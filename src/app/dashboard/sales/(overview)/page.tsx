import { Banknote, ClipboardCheck, Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { createLoader, parseAsStringEnum } from "nuqs/server"

import PageSubtitle from "@/components/dashboard/page-subtitle"
import { SalesDashboard } from "@/components/sales/sales-dashboard"
import { SalesProBanner } from "@/components/sales/sales-pro-banner"
import { Button } from "@/components/ui/button"
import { getPaymentSettingsState } from "@/server/actions/payments/queries"
import { getSalesDashboardData } from "@/server/actions/sales/queries"
import {
  getCurrentOrganization,
  isProMember
} from "@/server/actions/user/queries"
import {
  defaultSalesDashboardPeriod,
  salesDashboardPeriodValues
} from "@/lib/sales-dashboard-period"

export const metadata: Metadata = {
  title: "Ventas"
}

const loadSalesDashboardSearchParams = createLoader({
  period: parseAsStringEnum([...salesDashboardPeriodValues]).withDefault(
    defaultSalesDashboardPeriod
  )
})

export default async function SalesPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()

  const [{ period }, currentOrg, isPro] = await Promise.all([
    loadSalesDashboardSearchParams(props.searchParams),
    getCurrentOrganization(),
    isProMember()
  ])

  if (!currentOrg) {
    notFound()
  }

  const [data, paymentSettings] = await Promise.all([
    getSalesDashboardData(currentOrg.id, period),
    getPaymentSettingsState(currentOrg.id)
  ])
  const salesEnabled = paymentSettings?.salesEnabled ?? true

  return (
    <div
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:gap-8
        sm:px-6 sm:py-6"
    >
      <PageSubtitle className="gap-3 pb-4 sm:items-end sm:gap-4 sm:pb-5">
        <PageSubtitle.Icon icon={Banknote} />
        <PageSubtitle.Title>Ventas</PageSubtitle.Title>
        <PageSubtitle.Description>
          Resumen de ventas y actividad reciente
        </PageSubtitle.Description>
        <PageSubtitle.Actions
          className="grid w-full grid-cols-2 gap-2 sm:mt-0 sm:flex sm:w-auto
            sm:flex-none"
        >
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/sales/closing">
              <ClipboardCheck data-icon="inline-start" />
              Cierre diario
            </Link>
          </Button>
          {salesEnabled && (
            <Button size="sm" asChild>
              <Link href="/dashboard/sales/new">
                <Plus data-icon="inline-start" />
                Nueva venta
              </Link>
            </Button>
          )}
        </PageSubtitle.Actions>
      </PageSubtitle>

      {!isPro && <SalesProBanner />}

      <SalesDashboard data={data} />
    </div>
  )
}
