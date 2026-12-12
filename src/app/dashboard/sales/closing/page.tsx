import { ReceiptText } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { createLoader, parseAsString } from "nuqs/server"

import PageSubtitle from "@/components/dashboard/page-subtitle"
import { SalesClosingReport } from "@/components/sales/sales-closing"
import { SalesClosingDateFilter } from "@/components/sales/sales-closing-date-filter"
import { SalesClosingExportButton } from "@/components/sales/sales-closing-export"
import { SalesProBanner } from "@/components/sales/sales-pro-banner"
import { getPaymentSettingsState } from "@/server/actions/payments/queries"
import { getSalesClosingData } from "@/server/actions/sales/queries"
import {
  getCurrentMembershipRole,
  getCurrentOrganization,
  isProMember
} from "@/server/actions/user/queries"
import {
  getSalesClosingDateValue,
  resolveSalesClosingDateValue
} from "@/lib/sales-closing-date"
import { MembershipRole } from "@/lib/types/organization"

export const metadata: Metadata = {
  title: "Cierre diario"
}

const loadSalesClosingSearchParams = createLoader({
  date: parseAsString
})

export default async function SalesClosingPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()

  const [{ date }, currentOrg, role, isPro] = await Promise.all([
    loadSalesClosingSearchParams(props.searchParams),
    getCurrentOrganization(),
    getCurrentMembershipRole(),
    isProMember()
  ])

  if (!currentOrg) {
    notFound()
  }

  const todayDateValue = getSalesClosingDateValue()
  const selectedDateValue = resolveSalesClosingDateValue(date, todayDateValue)
  const [data, paymentSettings] = await Promise.all([
    getSalesClosingData(currentOrg.id, selectedDateValue),
    getPaymentSettingsState(currentOrg.id)
  ])

  return (
    <div
      className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:gap-8
        sm:px-6 sm:py-6"
    >
      <PageSubtitle className="gap-3 pb-4 sm:items-end sm:gap-4 sm:pb-5">
        <PageSubtitle.Icon icon={ReceiptText} />
        <PageSubtitle.Title>Cierre diario</PageSubtitle.Title>
        <PageSubtitle.Description>
          Corte de caja y conciliación del día
        </PageSubtitle.Description>
        <PageSubtitle.Actions className="w-full sm:mt-0 sm:w-auto sm:flex-none">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SalesClosingDateFilter
              selectedDateValue={selectedDateValue}
              todayDateValue={todayDateValue}
            />
            <SalesClosingExportButton
              data={data}
              organizationName={currentOrg.name}
              className="w-full sm:w-auto"
            />
          </div>
        </PageSubtitle.Actions>
      </PageSubtitle>

      {!isPro && <SalesProBanner />}

      <SalesClosingReport
        data={data}
        isToday={selectedDateValue === todayDateValue}
        cashRegisterEnabled={paymentSettings?.cashRegisterEnabled ?? false}
        isPro={isPro}
        canManageSettings={role === MembershipRole.OWNER}
      />
    </div>
  )
}
