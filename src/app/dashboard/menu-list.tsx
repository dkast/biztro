"use client"

import { use, useState } from "react"
import toast from "react-hot-toast"
import { type Menu } from "@/generated/prisma-client/client"
import { CircleCheck, MoreHorizontal } from "lucide-react"
import { AnimatePresence, motion, MotionConfig } from "motion/react"
import { useAction } from "next-safe-action/hooks"
import Image from "next/image"
import Link from "next/link"
import gradient from "random-gradient"

import { UpgradeDialog } from "@/components/dashboard/upgrade-dialog"
import { AlertDialog } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { duplicateMenu, setActiveMenu } from "@/server/actions/menu/mutations"
import MenuCreate from "@/app/dashboard/menu-create"
import MenuDelete from "@/app/dashboard/menu-delete"
import { MenuRename } from "@/app/dashboard/menu-rename"
import { BasicPlanLimits } from "@/lib/types/billing"
import { MenuStatus } from "@/lib/types/menu"

const layoutTransition = { type: "spring", duration: 0.3, bounce: 0 } as const
const cardInitial = { opacity: 0, scale: 0.97 }
const cardAnimate = { opacity: 1, scale: 1 }
const cardExit = {
  opacity: 0,
  transition: { duration: 0.1, ease: "easeOut" as const }
}

export default function MenuList({
  promiseMenus
}: {
  promiseMenus: Promise<{ menus: Menu[]; activeMenuId: string | null }>
}) {
  const { menus, activeMenuId } = use(promiseMenus)
  return (
    <MotionConfig reducedMotion="user" transition={layoutTransition}>
      <AnimatePresence>
        {menus.map(menu => (
          <MenuCard
            key={menu.id}
            menu={menu}
            isActive={menu.id === activeMenuId}
          />
        ))}
        <motion.div
          key="create"
          layout
          initial={cardInitial}
          animate={cardAnimate}
          exit={cardExit}
        >
          <MenuCreate />
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  )
}

function MenuCard({ menu, isActive }: { menu: Menu; isActive: boolean }) {
  const [openDelete, setOpenDelete] = useState<boolean>(false)
  const [openRename, setOpenRename] = useState<boolean>(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const bgGradient = { background: gradient(menu.id) }

  const { execute: executeDuplicate, reset } = useAction(duplicateMenu, {
    onExecute: () => {
      toast.loading("Duplicando Menú...")
    },
    onSuccess: ({ data }) => {
      toast.dismiss()
      if (data?.failure) {
        if (data.failure.code === BasicPlanLimits.MENU_LIMIT_REACHED) {
          setShowUpgrade(true)
        } else {
          toast.error(data.failure.reason ?? "Ocurrió un error")
        }
        return
      }
      toast.success("Menú duplicado")
      reset()
    },
    onError: () => {
      toast.error("No se pudo duplicar el menú")
      reset()
    }
  })

  const { execute: executeSetActive, reset: resetActive } = useAction(
    setActiveMenu,
    {
      onExecute: () => {
        toast.loading("Actualizando menú activo...")
      },
      onSuccess: ({ data }) => {
        toast.dismiss()
        if (data?.failure) {
          toast.error(data.failure.reason ?? "Ocurrió un error")
          return
        }
        toast.success("Menú activo actualizado")
        resetActive()
      },
      onError: () => {
        toast.error("No se pudo actualizar el menú activo")
        resetActive()
      }
    }
  )

  const canSetActive = menu.status === MenuStatus.PUBLISHED && !isActive

  return (
    <motion.div
      layout
      initial={cardInitial}
      animate={cardAnimate}
      exit={cardExit}
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="smooth-shadow-ring-sm hover:smooth-shadow-ring-md grid
          h-[250px] grid-rows-5 overflow-hidden rounded-lg dark:bg-gray-800"
      >
        <Link
          href={`/menu-editor/${menu.id}`}
          prefetch={false}
          className="row-span-3 flex items-center justify-center"
          style={bgGradient}
        >
          <Image
            src="safari-pinned-tab.svg"
            alt={menu.name}
            className="size-16 opacity-10"
            unoptimized
            width={64}
            height={64}
          />
        </Link>
        <div
          className="row-span-2 flex flex-col justify-between gap-2 rounded-b-lg
            bg-white px-4 py-3 dark:bg-gray-900"
        >
          <Link href={`/menu-editor/${menu.id}`} prefetch={false}>
            <h2 className="font-medium">{menu.name}</h2>
          </Link>
          <div className="flex flex-row items-center justify-between gap-1">
            <div className="flex flex-row gap-1">
              {(() => {
                switch (menu.status) {
                  case MenuStatus.PUBLISHED:
                    return (
                      <Badge variant="blue" className="rounded-full">
                        Publicado
                      </Badge>
                    )
                  case MenuStatus.DRAFT:
                    return (
                      <Badge variant="secondary" className="rounded-full">
                        Borrador
                      </Badge>
                    )
                  default:
                    return null
                }
              })()}

              {isActive && menu.status === MenuStatus.PUBLISHED && (
                <Badge
                  variant="green"
                  className="flex items-center justify-between gap-1
                    rounded-full px-1.5"
                >
                  <CircleCheck className="size-3" />
                  Activo
                </Badge>
              )}
            </div>

            <AlertDialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-gray-700"
                    aria-label="Más acciones"
                  >
                    <MoreHorizontal className="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32">
                  <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link href={`/menu-editor/${menu.id}`} prefetch={false}>
                      <span>Editar</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => executeDuplicate({ id: menu.id })}
                  >
                    <span>Duplicar</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setOpenRename(true)}>
                    <span>Renombrar</span>
                  </DropdownMenuItem>
                  {canSetActive && (
                    <DropdownMenuItem
                      onClick={() => executeSetActive({ id: menu.id })}
                    >
                      <span>Marcar como activo</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      if (isActive) {
                        toast.error(
                          "No puedes eliminar el menú activo. Selecciona otro menú activo primero."
                        )
                        return
                      }
                      setOpenDelete(true)
                    }}
                  >
                    <span className="text-red-500">Eliminar</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </AlertDialog>
            <MenuDelete menu={menu} open={openDelete} setOpen={setOpenDelete} />
            <MenuRename menu={menu} open={openRename} setOpen={setOpenRename} />
          </div>
        </div>
      </motion.div>
      <UpgradeDialog
        open={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        title="Impulsa tu negocio con el plan Pro"
        description="Actualiza tu plan a Pro para crear más menús y acceder a todas las funciones premium."
      />
    </motion.div>
  )
}
