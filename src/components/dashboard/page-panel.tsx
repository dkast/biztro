"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef
} from "react"
import { useRouter } from "next/navigation"

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle
} from "@/components/ui/drawer"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

type CloseGuard = () => boolean

const PanelCloseGuardContext = createContext<
  (guard: CloseGuard | null) => void
>(() => {})

/** Registers a guard that returns true to block Esc/swipe dismissal of the panel. */
export function usePanelCloseGuard(guard: CloseGuard) {
  const register = useContext(PanelCloseGuardContext)
  const guardRef = useRef(guard)
  useEffect(() => {
    guardRef.current = guard
  })
  useEffect(() => {
    register(() => guardRef.current())
    return () => register(null)
  }, [register])
}

export default function Panel({
  title,
  description,
  children,
  className
}: {
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
}) {
  const router = useRouter()
  const isMobile = useIsMobile()
  const guardRef = useRef<CloseGuard | null>(null)
  const registerGuard = useCallback((guard: CloseGuard | null) => {
    guardRef.current = guard
  }, [])
  const handleOpenChange = (open: boolean) => {
    if (!open && !guardRef.current?.()) {
      router.back()
    }
  }

  return (
    <PanelCloseGuardContext.Provider value={registerGuard}>
      {isMobile ? (
        <Drawer
          open
          onOpenChange={handleOpenChange}
          modal
          disablePointerDismissal
        >
          <DrawerContent
            className={cn(
              className,
              "h-[96%] gap-y-2 shadow-sm focus:outline-hidden"
            )}
          >
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
            {children}
          </DrawerContent>
        </Drawer>
      ) : (
        <Sheet open onOpenChange={handleOpenChange} modal>
          <SheetContent
            className={className}
            onInteractOutside={event => event.preventDefault()}
            side="bottom"
          >
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription>{description}</SheetDescription>
            </SheetHeader>
            {children}
          </SheetContent>
        </Sheet>
      )}
    </PanelCloseGuardContext.Provider>
  )
}
