import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { QuickSaleScreen } from "@/components/sales/quick-sale-screen"
import { SalesFeatureActivationCard } from "@/components/sales/sales-feature-activation-card"
import { SalesProBanner } from "@/components/sales/sales-pro-banner"
import { getCustomerOptions } from "@/server/actions/customers/queries"
import { getPaymentFeatureState } from "@/server/actions/payments/queries"
import { getSalesCatalog } from "@/server/actions/sales/queries"
import {
  getCurrentMembershipRole,
  getCurrentOrganization,
  isProMember
} from "@/server/actions/user/queries"
import { MembershipRole } from "@/lib/types/organization"

export const metadata: Metadata = {
  title: "Nueva venta"
}

export default async function NewSalePage() {
  const [currentOrg, role, isPro] = await Promise.all([
    getCurrentOrganization(),
    getCurrentMembershipRole(),
    isProMember()
  ])

  if (!currentOrg) {
    notFound()
  }

  const paymentFeatureState = await getPaymentFeatureState(currentOrg.id)

  if (!paymentFeatureState) notFound()

  if (!paymentFeatureState.salesEnabled) {
    return (
      <div
        className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8
          sm:px-6"
      >
        {!isPro && <SalesProBanner />}
        <SalesFeatureActivationCard
          title="Punto de venta (POS)"
          description="El registro de nuevas ventas está desactivado para este negocio. Actívalo para cobrar órdenes desde Biztro."
          highlights={[
            "Registra ventas de comedor, para llevar y domicilio",
            "Acepta múltiples métodos de pago y cobros divididos",
            "Consulta tu historial de transacciones y cierre diario"
          ]}
          settingsHref="/dashboard/settings/sales?section=operations"
          ctaLabel="Activar en Configuración"
          isPro={isPro}
          canManageSettings={role === MembershipRole.OWNER}
        />
      </div>
    )
  }

  const [catalog, customers] = await Promise.all([
    getSalesCatalog(currentOrg.id),
    paymentFeatureState.creditEnabled
      ? getCustomerOptions(currentOrg.id)
      : Promise.resolve([])
  ])

  return (
    <div
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6"
    >
      {!isPro && <SalesProBanner />}
      <QuickSaleScreen
        key={currentOrg.id}
        catalog={catalog}
        isPro={isPro}
        customers={customers}
        acceptedMethods={paymentFeatureState.acceptedMethods}
        creditEnabled={paymentFeatureState.creditEnabled}
        paymentTiming={paymentFeatureState.paymentTiming}
      />
    </div>
  )
}
