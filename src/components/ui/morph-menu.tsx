"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger
} from "@ui-sdk/react/menu"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import { animate, mix, motionValue, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

const glassClassName = `bg-popover/85 text-popover-foreground backdrop-blur-xl
  backdrop-saturate-150
  shadow-[inset_0_0_0_1px_rgb(127_127_127/0.18),0_8px_24px_rgb(0_0_0/0.18)]`

// Shared by the menu triggers and any floating button that sits next to them
export const floatingControlClassName = cn(
  glassClassName,
  `inline-flex h-10 min-w-10 shrink-0 cursor-pointer touch-manipulation
  items-center justify-center gap-2 rounded-full border-0 text-sm font-medium
  outline-hidden select-none`,
  `transition-transform duration-150 ease-out active:scale-95
  focus-visible:ring-ring focus-visible:ring-2 motion-reduce:transition-none
  [&_svg]:size-4`
)

const surfaceRadius = 20
const openSpring = {
  type: "spring",
  visualDuration: 0.28,
  bounce: 0.2
} as const
const closeSpring = { type: "spring", visualDuration: 0.22, bounce: 0 } as const

// ui-sdk unmounts the popup when its own transition ends, so this invisible step
// holds it until the closing spring lands on the trigger. Opacity can't be used:
// it would switch off the backdrop blur inside.
const popupClassName = `w-60 overflow-visible border-0 bg-transparent p-0
  outline-hidden [--menu-height:var(--available-height)]
  transition-[outline-offset] duration-400 data-ending-style:outline-offset-1
  motion-reduce:duration-150`

const rowClassName = `relative flex min-h-11 cursor-pointer touch-manipulation
  items-center gap-3 rounded-2xl px-3 py-2 text-[0.9375rem] leading-5
  outline-hidden select-none data-highlighted:bg-popover-foreground/8 data-disabled:cursor-default
  data-disabled:opacity-40 data-destructive:text-destructive
  [&_svg]:size-4 [&_svg]:shrink-0`

const MorphMenuGroup = MenuGroup
const MorphMenuRadioGroup = MenuRadioGroup

type MorphMenuContextValue = {
  triggerRef: React.RefObject<HTMLElement | null>
  triggerSlot: HTMLElement | null
  setTriggerSlot: (slot: HTMLElement | null) => void
}

const MorphMenuContext = React.createContext<MorphMenuContextValue | null>(null)

function useMorphMenu() {
  const context = React.useContext(MorphMenuContext)
  if (!context)
    throw new Error("MorphMenu parts must be used within a MorphMenu")
  return context
}

function MorphMenuProvider({ children }: { children: React.ReactNode }) {
  const triggerRef = React.useRef<HTMLElement>(null)
  const [triggerSlot, setTriggerSlot] = React.useState<HTMLElement | null>(null)
  const value = React.useMemo(
    () => ({ triggerRef, triggerSlot, setTriggerSlot }),
    [triggerSlot]
  )

  return <MorphMenuContext value={value}>{children}</MorphMenuContext>
}

function MorphMenu(props: React.ComponentProps<typeof Menu>) {
  return (
    <MorphMenuProvider>
      <Menu {...props} />
    </MorphMenuProvider>
  )
}

function MorphMenuSub(props: React.ComponentProps<typeof MenuSub>) {
  return (
    <MorphMenuProvider>
      <MenuSub {...props} />
    </MorphMenuProvider>
  )
}

// While the menu is up, its surface stands in for the button: the button hides
// and its content is drawn on the surface, so the two never overlap.
function MorphMenuTrigger({
  variant = "icon",
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuTrigger>,
  "className" | "children" | "ref"
> & {
  variant?: "icon" | "label"
  className?: string
  children: React.ReactNode
}) {
  const { triggerRef, triggerSlot } = useMorphMenu()

  return (
    <>
      <MenuTrigger
        ref={(node: HTMLElement | null) => {
          triggerRef.current = node
        }}
        className={cn(
          floatingControlClassName,
          variant === "label" && "px-4",
          triggerSlot && "opacity-0",
          className
        )}
        {...props}
      >
        {children}
      </MenuTrigger>
      {triggerSlot && createPortal(children, triggerSlot)}
    </>
  )
}

// The popup always has its final size so placement never jumps. Inside it, one
// glass surface grows from the trigger. It clips the rows itself and is the only
// element written per frame, which keeps iOS Safari inside its frame budget.
function MorphMenuSurface({
  children,
  isSubmenu = false
}: {
  children: React.ReactNode
  isSubmenu?: boolean
}) {
  const { triggerRef, setTriggerSlot } = useMorphMenu()
  const shouldReduceMotion = useReducedMotion()
  const sizerRef = React.useRef<HTMLDivElement>(null)
  const surfaceRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const slotRef = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const sizer = sizerRef.current
    const content = contentRef.current
    if (!sizer || !content) return

    const fit = () => {
      sizer.style.height = `${content.offsetHeight}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(content)
    return () => observer.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    const sizer = sizerRef.current
    const surface = surfaceRef.current
    const content = contentRef.current
    const slot = slotRef.current
    // ui-sdk only adds the popover attribute after this effect, so don't query it
    const popup = sizer?.parentElement
    if (!sizer || !surface || !content || !popup || shouldReduceMotion) return

    const progress = motionValue(0)
    const from = { x: 0, y: 0, width: 0, height: 0 }
    const to = { width: 0, height: 0 }

    const draw = () => {
      const value = progress.get()
      const radius = mix(from.height / 2, surfaceRadius, Math.min(value, 1))
      surface.style.width = `${Math.max(0, mix(from.width, to.width, value))}px`
      surface.style.height = `${Math.max(0, mix(from.height, to.height, value))}px`
      surface.style.borderRadius = `${radius}px`
      surface.style.transform = `translate3d(${mix(from.x, 0, value)}px, ${mix(from.y, 0, value)}px, 0)`
    }

    // Pins the surface to the popup corner nearest the trigger, so growing it
    // only takes a size and a short offset.
    const measure = () => {
      const trigger = triggerRef.current
      if (!trigger) return
      const box = sizer.getBoundingClientRect()
      const rect = trigger.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const isRight = centerX > box.left + box.width / 2
      const isBottom = !isSubmenu && centerY > box.top + box.height / 2

      to.width = box.width
      to.height = box.height
      from.width = isSubmenu ? 0 : rect.width
      from.height = isSubmenu ? 0 : rect.height
      from.x = isSubmenu
        ? 0
        : isRight
          ? rect.right - box.right
          : rect.left - box.left
      from.y = isSubmenu
        ? centerY - box.top
        : isBottom
          ? rect.bottom - box.bottom
          : rect.top - box.top

      for (const element of [surface, content, slot]) {
        if (!element) continue
        element.style.left = isRight ? "auto" : "0"
        element.style.right = isRight ? "0" : "auto"
        element.style.top = isBottom ? "auto" : "0"
        element.style.bottom = isBottom ? "0" : "auto"
      }
      content.style.transformOrigin = `${isRight ? "right" : "left"} ${isBottom ? "bottom" : "top"}`
      if (slot) {
        slot.style.width = `${rect.width}px`
        slot.style.height = `${rect.height}px`
      }
      draw()
    }

    let isOpen: boolean | undefined
    const follow = () => {
      const isOpenNow = !popup.hasAttribute("data-ending-style")
      if (isOpenNow === isOpen) return
      isOpen = isOpenNow
      measure()
      surface.toggleAttribute("data-shown", isOpen)
      void animate(progress, isOpen ? 1 : 0, {
        ...(isOpen ? openSpring : closeSpring),
        restDelta: 0.0005,
        restSpeed: 0.005
      })
    }

    const stopDrawing = progress.on("change", draw)
    const attributes = new MutationObserver(follow)
    attributes.observe(popup, { attributeFilter: ["data-ending-style"] })
    const resize = new ResizeObserver(() => {
      to.width = sizer.offsetWidth
      to.height = sizer.offsetHeight
      draw()
    })
    resize.observe(sizer)
    setTriggerSlot(slot)
    measure()
    // The popup is positioned after this effect but before the first paint
    queueMicrotask(measure)
    // Lets the resting trigger paint once, so the rows and icon transition from it
    const frame = requestAnimationFrame(follow)

    return () => {
      cancelAnimationFrame(frame)
      stopDrawing()
      attributes.disconnect()
      resize.disconnect()
      progress.stop()
      setTriggerSlot(null)
    }
  }, [isSubmenu, setTriggerSlot, shouldReduceMotion, triggerRef])

  return (
    <div ref={sizerRef} className="relative w-full">
      <div
        ref={surfaceRef}
        className={cn(
          glassClassName,
          `group/surface absolute size-full overflow-clip rounded-[1.25rem]
          motion-reduce:transition-opacity motion-reduce:duration-150
          motion-reduce:in-data-ending-style:opacity-0
          motion-reduce:in-data-starting-style:opacity-0`
        )}
      >
        <div
          ref={contentRef}
          className="absolute max-h-(--menu-height) w-60 scale-90
            overflow-y-auto overscroll-contain p-1.5 opacity-0 blur-[8px]
            transition-[opacity,filter,scale] duration-150
            ease-[cubic-bezier(0.23,1,0.32,1)]
            group-data-shown/surface:scale-100
            group-data-shown/surface:opacity-100
            group-data-shown/surface:blur-[0px]
            group-data-shown/surface:delay-50
            group-data-shown/surface:duration-300 motion-reduce:scale-100
            motion-reduce:opacity-100 motion-reduce:blur-none
            motion-reduce:transition-none"
        >
          {children}
        </div>
        {!isSubmenu && !shouldReduceMotion && (
          <span
            ref={slotRef}
            aria-hidden="true"
            className="pointer-events-none absolute flex items-center
              justify-center gap-2 text-sm font-medium whitespace-nowrap
              transition-[opacity,filter] delay-75 duration-200
              ease-[cubic-bezier(0.23,1,0.32,1)]
              group-data-shown/surface:opacity-0
              group-data-shown/surface:blur-[8px]
              group-data-shown/surface:delay-0
              group-data-shown/surface:duration-150 [&_svg]:size-4"
          />
        )}
      </div>
    </div>
  )
}

function MorphMenuContent({
  children,
  align = "end",
  ...props
}: Omit<
  React.ComponentProps<typeof MenuContent>,
  "children" | "className" | "sideOffset"
> & { children: React.ReactNode }) {
  return (
    <MenuContent
      align={align}
      // Tucks the menu slightly over the trigger so the two stay connected
      sideOffset={-10}
      className={popupClassName}
      {...props}
    >
      <MorphMenuSurface>{children}</MorphMenuSurface>
    </MenuContent>
  )
}

function MorphMenuSubContent({ children }: { children: React.ReactNode }) {
  return (
    <MenuSubContent className={popupClassName}>
      <MorphMenuSurface isSubmenu>{children}</MorphMenuSurface>
    </MenuSubContent>
  )
}

function MorphMenuItem({
  className,
  ...props
}: Omit<React.ComponentProps<typeof MenuItem>, "className"> & {
  className?: string
}) {
  return <MenuItem className={cn(rowClassName, className)} {...props} />
}

function MorphMenuSubTrigger({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuSubTrigger>,
  "children" | "className" | "ref"
> & { children: React.ReactNode }) {
  const { triggerRef } = useMorphMenu()

  return (
    <MenuSubTrigger
      ref={(node: HTMLElement | null) => {
        triggerRef.current = node
      }}
      className={rowClassName}
      {...props}
    >
      <span className="flex-1">{children}</span>
      <ChevronRightIcon aria-hidden="true" className="rtl:-scale-x-100" />
    </MenuSubTrigger>
  )
}

function SelectionMark() {
  return (
    <span aria-hidden="true" className="flex size-4 shrink-0">
      <MenuItemIndicator>
        <CheckIcon />
      </MenuItemIndicator>
    </span>
  )
}

function MorphMenuRadioItem({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuRadioItem>,
  "children" | "className"
> & { children: React.ReactNode }) {
  return (
    <MenuRadioItem className={rowClassName} {...props}>
      <SelectionMark />
      {children}
    </MenuRadioItem>
  )
}

function MorphMenuCheckboxItem({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuCheckboxItem>,
  "children" | "className"
> & { children: React.ReactNode }) {
  return (
    <MenuCheckboxItem className={rowClassName} {...props}>
      <SelectionMark />
      {children}
    </MenuCheckboxItem>
  )
}

function MorphMenuLabel({
  children,
  ...props
}: Omit<React.ComponentProps<typeof MenuGroupLabel>, "className">) {
  return (
    <MenuGroupLabel
      className="text-muted-foreground px-3 pt-2 pb-1 text-xs font-medium"
      {...props}
    >
      {children}
    </MenuGroupLabel>
  )
}

function MorphMenuSeparator() {
  return <MenuSeparator className="bg-border mx-3 my-1.5 h-px border-0" />
}

export {
  MorphMenu,
  MorphMenuCheckboxItem,
  MorphMenuContent,
  MorphMenuGroup,
  MorphMenuItem,
  MorphMenuLabel,
  MorphMenuRadioGroup,
  MorphMenuRadioItem,
  MorphMenuSeparator,
  MorphMenuSub,
  MorphMenuSubContent,
  MorphMenuSubTrigger,
  MorphMenuTrigger
}
