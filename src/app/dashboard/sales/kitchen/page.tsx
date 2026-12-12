import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { connection } from "next/server"

import { KitchenBoard } from "@/components/kitchen/kitchen-board"
import { OrderRealtimeProvider } from "@/components/orders/order-realtime-provider"
import { SalesFeatureActivationCard } from "@/components/sales/sales-feature-activation-card"
import { SalesProBanner } from "@/components/sales/sales-pro-banner"
import { getPaymentSettingsState } from "@/server/actions/payments/queries"
import {
  getCurrentMembershipRole,
  getCurrentOrganization,
  isProMember
} from "@/server/actions/user/queries"
import {
  getKitchenBoard,
  getKitchenReadyOrders,
  loadOrderSnapshot
} from "@/server/sales/orders"
import { MembershipRole } from "@/lib/types/organization"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Cocina"
}

function getSingleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function KitchenPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()

  const [searchParams, organization, role, isPro] = await Promise.all([
    props.searchParams,
    getCurrentOrganization(),
    getCurrentMembershipRole(),
    isProMember()
  ])

  if (!organization) notFound()

  const paymentSettings = await getPaymentSettingsState(organization.id)
  const kdsEnabled = paymentSettings?.kdsEnabled ?? false
  const hasPendingKitchenActivity =
    (paymentSettings?.activeKitchenOrders ?? 0) > 0 ||
    (paymentSettings?.pendingKitchenVoids ?? 0) > 0

  if (!kdsEnabled && !hasPendingKitchenActivity) {
    return (
      <div
        className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8
          sm:px-6"
      >
        {!isPro && <SalesProBanner />}
        <SalesFeatureActivationCard
          title="Pantalla de cocina (KDS)"
          description="Coordina la preparación de órdenes en tiempo real desde cocina sin usar comandas en papel."
          highlights={[
            "Recibe órdenes nuevas automáticamente desde el punto de venta",
            "Controla el estado de preparación (Nueva, En preparación, Lista) en tiempo real",
            "Recibe avisos inmediatos en cocina cuando se cancela una venta"
          ]}
          settingsHref="/dashboard/settings/sales?section=operations"
          ctaLabel="Activar en Configuración"
          isPro={isPro}
          canManageSettings={role === MembershipRole.OWNER}
        />
      </div>
    )
  }

  const isReadyView = getSingleParam(searchParams.vista) === "listas"
  const readyPageParam = Number.parseInt(
    getSingleParam(searchParams.paginaListas) ?? "1",
    10
  )

  const snapshot = await loadOrderSnapshot("kitchen-snapshot", async () => {
    const [board, readyPage] = await Promise.all([
      getKitchenBoard(organization.id),
      isReadyView
        ? getKitchenReadyOrders(
            organization.id,
            Number.isFinite(readyPageParam) ? readyPageParam : 1
          )
        : Promise.resolve(null)
    ])

    return {
      board,
      readyPage,
      paymentTiming: paymentSettings?.paymentTiming ?? "PAY_FIRST"
    }
  })

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 px-4 py-4 sm:px-6",
        // The ready list scrolls with the page, so it can't be clamped to the viewport.
        isReadyView
          ? "sm:min-h-[calc(100dvh-4rem)]"
          : "sm:h-[calc(100dvh-4rem)]"
      )}
    >
      {!isPro && <SalesProBanner />}
      <OrderRealtimeProvider key={organization.id}>
        <KitchenBoard snapshot={snapshot} organizationId={organization.id} />
      </OrderRealtimeProvider>
    </div>
  )
}
