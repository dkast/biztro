import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode
} from "react"
import ReactDOM from "react-dom"
import { ROOT_NODE, useEditor, useNode } from "@craftjs/core"
import { useAtom } from "jotai"
import {
  ArrowDown,
  ArrowUp,
  Clipboard,
  ClipboardPaste,
  Move,
  SquareMousePointer,
  Trash
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog"
import { useIsMobile } from "@/hooks/use-mobile"
import { elementPropsAtom } from "@/lib/atoms"

export const RenderNode = ({ render }: { render: ReactNode }) => {
  const { id } = useNode()
  const { actions, query, isActive } = useEditor((_state, query) => ({
    isActive: query.getEvent("selected").contains(id)
  }))

  const {
    isHover,
    dom,
    name,
    moveable,
    deletable,
    connectors: { drag },
    parent,
    props
  } = useNode(node => ({
    isHover: node.events.hovered,
    dom: node.dom,
    name: node.data.custom.displayName || node.data.displayName,
    moveable: query.node(node.id).isDraggable(),
    deletable: query.node(node.id).isDeletable(),
    parent: node.data.parent,
    props: node.data.props
  }))

  const isMobile = useIsMobile()

  const [propsCopy, setPropsCopy] = useAtom(elementPropsAtom)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false) // New state for alert dialog
  const toolbarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (dom) {
      if (isActive) dom.classList.add("component-selected")
      else dom.classList.remove("component-selected")
      if (isHover) dom.classList.add("component-hovered")
      else dom.classList.remove("component-hovered")
    }
  }, [dom, isActive, isHover])

  // The toolbar is fixed and lives outside the preview iframe, so it has to
  // track the node every frame to follow scrolling, resizing and layout changes.
  useLayoutEffect(() => {
    if (!isActive || !dom) return
    let animationFrame: number

    const followNode = () => {
      animationFrame = requestAnimationFrame(followNode)
      const toolbar = toolbarRef.current
      if (toolbar) positionToolbar(toolbar, dom, isMobile)
    }
    followNode()

    return () => cancelAnimationFrame(animationFrame)
  }, [dom, isActive, isMobile])

  const moveBy = (offset: number) => {
    const siblings = query.node(ROOT_NODE).descendants()
    const currentIndex = siblings.findIndex((node: string) => node === id)
    if (currentIndex < 0) return
    actions.move(id, parent ?? ROOT_NODE, currentIndex + offset)
  }

  const onPasteProps = (clonedProps: unknown) => {
    actions.setProp(id, props => {
      // oxlint-disable-next-line no-unused-vars
      props = Object.assign(props, clonedProps) // skipcq: JS-0356
    })
  }

  const onCopyProps = (props: Record<string, unknown>) => {
    // oxlint-disable-next-line no-unused-vars
    const { data, text, ...propsCopy } = props // skipcq: JS-0356
    setPropsCopy(propsCopy)
  }

  return (
    <>
      {isActive
        ? ReactDOM.createPortal(
            <>
              <div
                ref={toolbarRef}
                className="fixed z-40 flex h-8 items-center gap-5 rounded-sm
                  bg-gray-800 p-4 text-xs text-white shadow-sm sm:-mt-7 sm:h-6
                  sm:gap-3 sm:p-2 dark:bg-gray-900"
                style={{ right: isMobile ? 10 : "auto" }}
              >
                <h2 className="flex">{name}</h2>
                {moveable ? (
                  <span
                    className="hidden cursor-move sm:block"
                    ref={ref => {
                      if (ref) {
                        drag(ref)
                      }
                    }}
                  >
                    <Move className="size-3" />
                  </span>
                ) : null}
                {id !== ROOT_NODE && (
                  <button
                    className="cursor-pointer active:scale-90"
                    onClick={() => moveBy(-1)}
                  >
                    <ArrowUp className="size-5 sm:size-3.5" />
                  </button>
                )}
                {id !== ROOT_NODE && (
                  <button
                    className="cursor-pointer active:scale-90"
                    onClick={() => moveBy(2)}
                  >
                    <ArrowDown className="size-5 sm:size-3.5" />
                  </button>
                )}
                {deletable ? (
                  <button
                    className="cursor-pointer active:scale-90"
                    onMouseDown={(e: React.MouseEvent) => {
                      e.stopPropagation()
                      if (isMobile) {
                        setShowDeleteDialog(true)
                      } else {
                        actions.delete(id)
                      }
                    }}
                  >
                    <Trash className="size-5 sm:size-3.5" />
                  </button>
                ) : null}
                <button
                  className="cursor-pointer active:scale-90"
                  onClick={() => {
                    onCopyProps(props)
                  }}
                >
                  <Clipboard className="size-5 sm:size-3.5" />
                </button>
                {Object.keys(propsCopy).length !== 0 ? (
                  <button
                    className="cursor-pointer active:scale-90"
                    onClick={() => onPasteProps(propsCopy)}
                  >
                    <ClipboardPaste className="size-5 sm:size-3.5" />
                  </button>
                ) : null}
                {id !== ROOT_NODE && (
                  <button
                    className="cursor-pointer active:scale-90"
                    onClick={() => {
                      actions.selectNode(parent ?? undefined)
                    }}
                  >
                    <SquareMousePointer className="size-5 sm:size-3.5" />
                  </button>
                )}
              </div>

              <AlertDialog
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar</AlertDialogTitle>
                    <AlertDialogDescription>
                      ¿Estás seguro de remover este elemento?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => actions.delete(id)}>
                      Remover
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>,
            document.querySelector(".page-container") ?? document.body
          )
        : null}
      {render}
    </>
  )
}

// Pins the toolbar to the top of the canvas while the node is partly scrolled
// out, and hides it once the node is no longer visible.
function positionToolbar(
  toolbar: HTMLElement,
  dom: HTMLElement,
  isMobile: boolean
) {
  const node = dom.getBoundingClientRect()
  const frame = dom.ownerDocument.defaultView?.frameElement
  const frameRect = frame?.getBoundingClientRect()
  const canvasRect = document
    .getElementById("editor-canvas")
    ?.getBoundingClientRect()

  const frameTop = frameRect?.top ?? 0
  const canvasTop = canvasRect?.top ?? 0
  const nodeTop = frameTop + node.top
  const nodeBottom = frameTop + node.bottom
  const isVisible =
    nodeBottom > Math.max(canvasTop, frameTop) &&
    nodeTop <
      Math.min(
        canvasRect?.bottom ?? window.innerHeight,
        frameRect?.bottom ?? window.innerHeight
      )
  // The toolbar sits above the node through a negative margin.
  const marginTop = parseFloat(getComputedStyle(toolbar).marginTop) || 0

  toolbar.style.visibility = isVisible ? "visible" : "hidden"
  toolbar.style.top = `${Math.max(nodeTop, frameTop, canvasTop - marginTop)}px`
  toolbar.style.left = isMobile
    ? "auto"
    : `${(frameRect?.left ?? 0) + node.left}px`
}
