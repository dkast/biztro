"use client"

import {
  Fragment,
  use,
  useEffect,
  useRef,
  useState,
  useTransition
} from "react"
import toast from "react-hot-toast"
import * as Sentry from "@sentry/nextjs"
import { type feedbackIntegration } from "@sentry/nextjs"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  Banknote,
  ChevronRight,
  ChevronsUpDown,
  Crown,
  Images,
  LayoutTemplate,
  Megaphone,
  Plus,
  Settings,
  ShoppingBag,
  type LucideIcon
} from "lucide-react"
import { useAction } from "next-safe-action/hooks"
import Link from "next/link"
import {
  usePathname,
  useRouter,
  useSelectedLayoutSegment
} from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import type { getPaymentFeatureState } from "@/server/actions/payments/queries"
import { switchOrganization } from "@/server/actions/user/mutations"
import { getCurrentOrganization } from "@/server/actions/user/queries"
import { authClient } from "@/lib/auth-client"
import { Plan } from "@/lib/types/billing"
import { getInitials } from "@/lib/utils"

type NavigationItem = {
  title: string
  url: string
  icon?: LucideIcon
  items?: NavigationItem[]
}

const navigation: NavigationItem[] = [
  { title: "Menús", url: "/dashboard", icon: LayoutTemplate },
  {
    title: "Ventas",
    url: "/dashboard/sales",
    icon: Banknote,
    items: [
      { title: "Ventas", url: "/dashboard/sales" },
      { title: "Punto de venta", url: "/dashboard/sales/new" },
      { title: "Cocina", url: "/dashboard/sales/kitchen" },
      { title: "Por cobrar", url: "/dashboard/sales/pending" },
      { title: "Transacciones", url: "/dashboard/sales/transactions" },
      { title: "Cierre diario", url: "/dashboard/sales/closing" },
      { title: "Cartera", url: "/dashboard/sales/receivables" }
    ]
  },
  {
    title: "Catálogo",
    url: "/dashboard/menu-items",
    icon: ShoppingBag,
    items: [
      { title: "Productos", url: "/dashboard/menu-items" },
      { title: "Categorías", url: "/dashboard/menu-items/categories" },
      { title: "Traducciones", url: "/dashboard/menu-items/translations" }
    ]
  },
  { title: "Medios", url: "/dashboard/media", icon: Images },
  {
    title: "Configuración",
    url: "/dashboard/settings",
    icon: Settings,
    items: [
      { title: "General", url: "/dashboard/settings" },
      { title: "Sucursal", url: "/dashboard/settings/locations" },
      { title: "Ventas y operación", url: "/dashboard/settings/sales" },
      { title: "Miembros", url: "/dashboard/settings/members" },
      { title: "Suscripción", url: "/dashboard/settings/billing" }
    ]
  }
]

export default function AppSidebar({
  promiseOrganization,
  promisePaymentFeatureState
}: {
  promiseOrganization: ReturnType<typeof getCurrentOrganization>
  promisePaymentFeatureState: ReturnType<typeof getPaymentFeatureState>
}) {
  const currentOrg = use(promiseOrganization)
  const paymentFeatureState = use(promisePaymentFeatureState)
  const { isMobile, setOpenMobile } = useSidebar()
  const showSalesGroup =
    !paymentFeatureState ||
    paymentFeatureState.salesEnabled ||
    paymentFeatureState.hasSalesHistory ||
    paymentFeatureState.openOrders > 0 ||
    paymentFeatureState.activeKitchenOrders > 0 ||
    paymentFeatureState.pendingKitchenVoids > 0 ||
    paymentFeatureState.hasCreditHistory ||
    paymentFeatureState.hasCashClosingHistory

  const visibleNavigation = navigation
    .filter(item => item.title !== "Ventas" || showSalesGroup)
    .map(item => {
      if (item.title !== "Ventas" || !item.items) return item

      return {
        ...item,
        items: item.items.filter(subItem => {
          if (subItem.title === "Punto de venta") {
            return paymentFeatureState?.salesEnabled !== false
          }

          if (subItem.title === "Cocina") {
            return (
              paymentFeatureState?.salesEnabled !== false ||
              Boolean(paymentFeatureState?.activeKitchenOrders) ||
              Boolean(paymentFeatureState?.pendingKitchenVoids)
            )
          }

          if (subItem.title === "Cartera") {
            return (
              Boolean(paymentFeatureState?.creditEnabled) ||
              Boolean(paymentFeatureState?.hasCreditHistory)
            )
          }

          if (subItem.title === "Por cobrar") {
            return (
              paymentFeatureState?.paymentTiming === "PAY_ON_DELIVERY" ||
              Boolean(paymentFeatureState?.openOrders)
            )
          }

          return true
        })
      }
    })

  const closeMobileSidebar = () => {
    if (isMobile) setOpenMobile(false)
  }

  return (
    <>
      <SidebarWorkgroup onNavigate={closeMobileSidebar} />
      <SidebarContent className="no-scrollbar scroll-fade scroll-fade-16">
        <SidebarGroup>
          <SidebarContent className="no-scrollbar scroll-fade scroll-fade-16">
            <SidebarMenu>
              {visibleNavigation.map(item => (
                <Fragment key={item.title}>
                  {item.items ? (
                    <Collapsible
                      asChild
                      defaultOpen
                      className="group/collapsible"
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton tooltip={item.title}>
                            {item.icon && <item.icon />}
                            <span>{item.title}</span>
                            <ChevronRight
                              className="ml-auto transition-transform
                                duration-200
                                group-data-[state=open]/collapsible:rotate-90"
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items?.map(subItem => (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarSubLink
                                  item={subItem}
                                  onNavigate={closeMobileSidebar}
                                />
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  ) : (
                    <SidebarMenuItem>
                      <SidebarLink
                        item={item}
                        onNavigate={closeMobileSidebar}
                      />
                    </SidebarMenuItem>
                  )}
                </Fragment>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        {currentOrg?.plan === Plan.BASIC && (
          <div className="p-1">
            <Card
              className="border-indigo-400/50 bg-radial-[at_0%_100%]
                from-pink-500/50 via-indigo-500/20 to-transparent shadow-none"
            >
              <CardHeader className="p-3 pb-2">
                <CardTitle className="text-sm">
                  <Crown
                    className="mr-1.5 inline size-4 align-text-top
                      text-amber-600 dark:text-amber-500"
                  />
                  Actualiza a Pro
                </CardTitle>
                <CardDescription
                  className="dark:text-foreground/80 text-foreground/60 text-xs"
                >
                  Productos y menús ilimitados, componentes adicionales y más.
                </CardDescription>
              </CardHeader>
              <CardFooter className="px-3">
                <Button
                  size="xs"
                  variant="default"
                  className="w-full bg-linear-to-r/oklch from-sky-500
                    to-indigo-500 text-white"
                  asChild
                >
                  <Link
                    href="/dashboard/settings/billing"
                    prefetch={false}
                    onClick={closeMobileSidebar}
                  >
                    Actualiza ahora
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <AttachToFeedbackButton />
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </>
  )
}

function SidebarLink({
  item,
  onNavigate
}: {
  item: NavigationItem
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const segment = useSelectedLayoutSegment()

  let isActive = false
  if (!segment || segment === "(start)") {
    isActive = pathname?.includes(item.url) ?? false
  } else {
    isActive = item.url.includes(segment)
  }

  return (
    <SidebarMenuButton asChild isActive={isActive}>
      <Link href={item.url} prefetch={false} onClick={onNavigate}>
        {item.icon && <item.icon />}
        <span>{item.title}</span>
      </Link>
    </SidebarMenuButton>
  )
}

function SidebarSubLink({
  item,
  onNavigate
}: {
  item: NavigationItem
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const isActive = item.url === pathname

  return (
    <SidebarMenuSubButton asChild isActive={isActive}>
      <Link href={item.url} prefetch={false} onClick={onNavigate}>
        <span>{item.title}</span>
      </Link>
    </SidebarMenuSubButton>
  )
}

function SidebarWorkgroup({ onNavigate }: { onNavigate?: () => void }) {
  const { data: organizations, refetch } = authClient.useListOrganizations()

  const { data: currentOrg } = useQuery({
    queryKey: ["workgroup", "current"],
    queryFn: async () => {
      refetch()
      return await getCurrentOrganization()
    }
  })

  const queryClient = useQueryClient()
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const { execute } = useAction(switchOrganization, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        // Revalidate the current organization
        queryClient.invalidateQueries({
          queryKey: ["workgroup", "current"]
        })
        // router.replace("/dashboard")
        startTransition(() => {
          router.replace("/dashboard")
        })
        onNavigate?.()
      } else if (data?.failure?.reason) {
        toast.error(data.failure.reason)
      }
    },
    onError: error => {
      console.error(error)
      Sentry.captureException(error, {
        tags: { section: "sidebar-switch-org" }
      })
      toast.error("No se pudo cambiar de organización")
    },
    onSettled: () => {
      refetch()
    }
  })

  const handleSwitchOrganization = async (organizationId: string) => {
    await execute({
      organizationId,
      currentOrganizationId: currentOrg?.id ?? ""
    })
  }

  if (isPending) return <SkeletonWorkgroup />

  if (!currentOrg && organizations?.length === 0)
    return (
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuButton asChild size="lg">
            <Link
              href="/dashboard/create-org"
              prefetch={false}
              onClick={onNavigate}
            >
              <div
                className="border-sidebar-border grid size-8 place-items-center
                  rounded-sm border shadow-sm"
              >
                <Plus className="size-4" />
              </div>
              <span className="truncate font-semibold">Crear organización</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenu>
      </SidebarHeader>
    )

  return (
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent
                  data-[state=open]:text-sidebar-accent-foreground"
              >
                {currentOrg ? (
                  <>
                    <div
                      className="bg-sidebar-primary
                        text-sidebar-primary-foreground flex aspect-square
                        size-8 items-center justify-center rounded-lg"
                    >
                      <Avatar className="size-8 rounded-sm shadow-sm">
                        <AvatarImage src={currentOrg.logo ?? undefined} />
                        <AvatarFallback className="text-xs">
                          {getInitials(currentOrg.name)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">
                        {currentOrg.name}
                      </span>
                      <span className="truncate text-xs">
                        {currentOrg.plan === Plan.BASIC ? "Básico" : "Pro"}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className="truncate">Selecciona un negocio</span>
                )}
                <ChevronsUpDown className="ml-auto" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56
                rounded-lg"
              align="start"
              side="bottom"
              sideOffset={4}
            >
              <DropdownMenuLabel className="text-muted-foreground text-xs">
                Organizaciones
              </DropdownMenuLabel>
              {organizations?.map(organization => (
                <DropdownMenuItem
                  key={organization.name}
                  onClick={() => handleSwitchOrganization(organization.id)}
                  className="gap-2 p-2"
                >
                  {/* <div className="flex size-6 items-center justify-center rounded-xs border">
                    <Avatar className="size-5 rounded-xs shadow-sm">
                      <AvatarImage src={organization.logo ?? undefined} />
                      <AvatarFallback className="text-xs">
                        {getInitials(organization.name)}
                      </AvatarFallback>
                    </Avatar>
                  </div> */}
                  {organization.name}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="gap-2 p-2">
                <Link
                  href="/dashboard/create-org"
                  prefetch={false}
                  onClick={onNavigate}
                  className="flex items-center gap-2"
                >
                  <div
                    className="border-sidebar-border flex size-6 items-center
                      justify-center rounded-md border"
                  >
                    <Plus className="size-4" />
                  </div>
                  <div className="text-muted-foreground font-medium">
                    Agregar organización
                  </div>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  )
}

export function SkeletonWorkgroup() {
  return (
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem className="flex flex-row items-center gap-2 p-1.5">
          <Skeleton className="bg-sidebar-accent size-8" />
          <Skeleton className="bg-sidebar-accent h-6 w-24" />
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
  )
}

function AttachToFeedbackButton() {
  // Explicitly set the state type to any (adjust as needed).
  const [feedback, setFeedback] =
    useState<ReturnType<typeof feedbackIntegration>>()
  useEffect(() => {
    setFeedback(Sentry.getFeedback())
  }, [])

  // Set the Sentry user based on the current user.
  const { data: session } = authClient.useSession()

  useEffect(() => {
    if (Sentry) {
      Sentry.setUser({
        name: session?.user?.name,
        email: session?.user?.email
      })
    }
  }, [session?.user?.email, session?.user?.name])

  // Type the ref as an HTMLButtonElement.
  const elRef = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (feedback && elRef.current) {
      const unsubscribe = feedback.attachTo(elRef.current)
      return () => unsubscribe?.()
    }
  }, [feedback])

  return (
    <SidebarMenuButton asChild size="sm">
      <a href="#" ref={elRef}>
        <Megaphone />
        <span>Reportar un problema</span>
      </a>
    </SidebarMenuButton>
  )
}
