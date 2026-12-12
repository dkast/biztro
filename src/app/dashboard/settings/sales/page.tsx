import { Suspense } from "react"
import { Banknote } from "lucide-react"
import { type Metadata } from "next"
import { notFound } from "next/navigation"

import PageSubtitle from "@/components/dashboard/page-subtitle"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { getOrganizationSalesAndPaymentSettings } from "@/server/actions/organization/queries"
import {
  getCurrentMembershipRole,
  getCurrentOrganization,
  isProMember
} from "@/server/actions/user/queries"
import { SalesSettingsWorkspace } from "@/app/dashboard/settings/sales/sales-settings-workspace"
import { MembershipRole } from "@/lib/types/organization"

export const metadata: Metadata = {
  title: "Ventas y operación",
  description:
    "Configura los módulos de ventas, pantalla de cocina, corte de caja, métodos de pago y crédito"
}

export default function SalesSettingsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl grow px-4 sm:px-6 md:px-0">
      <PageSubtitle>
        <PageSubtitle.Icon icon={Banknote} />
        <PageSubtitle.Title>Ventas y operación</PageSubtitle.Title>
        <PageSubtitle.Description>
          Activa los módulos de ventas y define cómo cobra tu negocio
        </PageSubtitle.Description>
      </PageSubtitle>
      <Suspense fallback={<SalesSettingsSkeleton />}>
        <SalesSettingsContent />
      </Suspense>
    </div>
  )
}

async function SalesSettingsContent() {
  const [organization, role, isPro] = await Promise.all([
    getCurrentOrganization(),
    getCurrentMembershipRole(),
    isProMember()
  ])

  if (!organization) return notFound()

  const snapshot = await getOrganizationSalesAndPaymentSettings(organization.id)

  if (!snapshot) return notFound()

  return (
    <SalesSettingsWorkspace
      settings={snapshot.settings}
      canEdit={role === MembershipRole.OWNER}
      isPro={isPro}
      activeKitchenOrders={snapshot.activeKitchenOrders}
      pendingKitchenVoids={snapshot.pendingKitchenVoids}
    />
  )
}

function SalesSettingsSkeleton() {
  return (
    <div
      className="mt-8 flex flex-col gap-6 md:flex-row md:items-start md:gap-8"
      aria-hidden="true"
    >
      <div className="flex w-full gap-2 md:w-56 md:shrink-0 md:flex-col">
        <Skeleton className="h-9 w-28 md:w-full" />
        <Skeleton className="h-9 w-36 md:w-full" />
        <Skeleton className="h-9 w-24 md:w-full" />
      </div>
      <Card className="min-w-0 flex-1">
        <CardHeader className="gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-4/5" />
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-full" />
            </div>
            <Skeleton className="h-6 w-11 rounded-full" />
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-6">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <Skeleton className="h-6 w-11 rounded-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
