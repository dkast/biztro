import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

import { SalesClosingCashDrawer } from "@/components/sales/sales-closing-cash-drawer"
import { SalesClosingCollections } from "@/components/sales/sales-closing-collections"
import { SalesClosingHourlyChart } from "@/components/sales/sales-closing-hourly-chart"
import { SalesFeatureActivationCard } from "@/components/sales/sales-feature-activation-card"
import { SalesKpiAmount } from "@/components/sales/sales-kpi-amount"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item"
import { formatPrice } from "@/lib/currency"
import { roundClosingCurrency } from "@/lib/sales-closing-cash"
import { formatSalesClosingDateLongLabel } from "@/lib/sales-closing-date"
import {
  normalizeVoidReason,
  salesOrderTypeBadgeVariants,
  salesOrderTypeLabels,
  type SalesClosingData
} from "@/lib/types/sales"

type SalesClosingSummaryItem = {
  title: string
  meta: string
} & ({ kind: "currency"; value: number } | { kind: "count"; value: number })

function getSummaryItems(data: SalesClosingData): SalesClosingSummaryItem[] {
  const nonCashCollected = Math.max(
    0,
    roundClosingCurrency(data.todayCollected - data.recordedCashCollected)
  )
  const hasCreditActivity =
    data.todayCreditGenerated > 0 ||
    data.todayReceivableCollection > 0 ||
    data.collectionBreakdown.some(row => row.origin === "RECEIVABLE")

  const salesMeta = `${data.todayOrders} ${data.todayOrders === 1 ? "venta" : "ventas"} · Ticket ${formatPrice(data.todayAverageTicket, data.currency)}`
  const collectedMeta = `Efectivo ${formatPrice(data.recordedCashCollected, data.currency)} · Otros ${formatPrice(nonCashCollected, data.currency)}`

  if (hasCreditActivity) {
    return [
      {
        title: "Ventas del día",
        kind: "currency",
        value: data.todaySales,
        meta: salesMeta
      },
      {
        title: "Cobrado hoy",
        kind: "currency",
        value: data.todayCollected,
        meta: collectedMeta
      },
      {
        title: "Crédito generado",
        kind: "currency",
        value: data.todayCreditGenerated,
        meta: "Ventas pendientes de cobro"
      },
      {
        title: "Abonos de cartera",
        kind: "currency",
        value: data.todayReceivableCollection,
        meta: "Pagos de créditos previos"
      }
    ]
  }

  return [
    {
      title: "Ventas del día",
      kind: "currency",
      value: data.todaySales,
      meta: "Total vendido en la jornada"
    },
    {
      title: "Cobrado hoy",
      kind: "currency",
      value: data.todayCollected,
      meta: collectedMeta
    },
    {
      title: "Ventas completadas",
      kind: "count",
      value: data.todayOrders,
      meta: "Órdenes cerradas sin anular"
    },
    {
      title: "Ticket promedio",
      kind: "currency",
      value: data.todayAverageTicket,
      meta: "Promedio por venta completada"
    }
  ]
}

function getVoidReasonLabel(reason: string | null) {
  return normalizeVoidReason(reason) ?? "Sin motivo"
}

export function SalesClosingReport({
  data,
  isToday = false,
  cashRegisterEnabled = true,
  isPro = true,
  canManageSettings = false
}: {
  data: SalesClosingData
  isToday?: boolean
  cashRegisterEnabled?: boolean
  isPro?: boolean
  canManageSettings?: boolean
}) {
  const selectedDateLabel =
    formatSalesClosingDateLongLabel(data.selectedDateValue) ||
    "la fecha seleccionada"
  const summaryItems = getSummaryItems(data)
  const transactionsDayHref = `/dashboard/sales/transactions?range=custom&from=${data.selectedDateValue}&to=${data.selectedDateValue}`
  const currencyLocale = data.currency === "MXN" ? "es-MX" : "en-US"
  const currencyFormat: Intl.NumberFormatOptions = {
    style: "currency",
    currency: data.currency,
    currencyDisplay: "symbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }

  return (
    <div className="flex flex-col gap-8 pb-6 sm:gap-10">
      {cashRegisterEnabled || data.cashClosing ? (
        <SalesClosingCashDrawer
          key={`${data.selectedDateValue}:${data.cashClosing?.status ?? "new"}:${data.cashClosing?.closedAt ?? ""}`}
          closingDate={data.selectedDateValue}
          currency={data.currency}
          recordedCashCollected={data.recordedCashCollected}
          cashClosing={data.cashClosing}
        />
      ) : (
        <SalesFeatureActivationCard
          compact
          title="Corte de caja desactivado"
          description="Activa el arqueo de efectivo para registrar fondo inicial, retiros y diferencias al cierre del día."
          settingsHref="/dashboard/settings/sales?section=operations"
          ctaLabel="Activar corte de caja"
          isPro={isPro}
          canManageSettings={canManageSettings}
        />
      )}

      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-balance">
            Resumen financiero del día
          </h2>
          <p className="text-muted-foreground text-sm">
            Totales registrados el {selectedDateLabel}
          </p>
        </div>

        <div className="border-border overflow-hidden rounded-lg border">
          <ItemGroup
            className="bg-border grid grid-cols-2 gap-px lg:grid-cols-4"
          >
            {summaryItems.map(item => (
              <Item
                key={item.title}
                className="bg-background min-w-0 flex-nowrap items-start
                  rounded-none border-0 px-4 py-3.5 sm:px-5"
              >
                <ItemContent className="min-w-0 gap-1.5">
                  <ItemTitle
                    className="text-muted-foreground w-full text-xs leading-5
                      font-medium sm:text-sm"
                  >
                    {item.title}
                  </ItemTitle>
                  <SalesKpiAmount
                    ariaLabel={
                      item.kind === "currency"
                        ? formatPrice(item.value, data.currency)
                        : item.value.toString()
                    }
                    className="text-foreground text-lg leading-none
                      font-semibold tabular-nums sm:text-xl"
                    value={item.value}
                    locales={
                      item.kind === "currency" ? currencyLocale : "es-MX"
                    }
                    format={
                      item.kind === "currency" ? currencyFormat : undefined
                    }
                    suffix={
                      item.kind === "currency" ? ` ${data.currency}` : undefined
                    }
                  />
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {item.meta}
                  </p>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-balance">
            Conciliación por método y origen
          </h2>
          <p className="text-muted-foreground text-sm">
            Desglose del dinero recibido por forma de pago y origen
          </p>
        </div>

        <SalesClosingCollections
          breakdown={data.collectionBreakdown}
          currency={data.currency}
          totalCollected={data.todayCollected}
          saleCollections={data.todayPaidAtSale}
          receivableCollections={data.todayReceivableCollection}
        />
      </section>

      {data.voidedSales > 0 && (
        <section className="min-w-0 space-y-3">
          <div
            className="flex flex-col items-start gap-2 sm:flex-row
              sm:items-center sm:justify-between sm:gap-4"
          >
            <div>
              <h2 className="text-base font-semibold text-balance">
                Cancelaciones por motivo
              </h2>
              <p className="text-muted-foreground text-sm tabular-nums">
                {data.voidedSales} {data.voidedSales === 1 ? "venta" : "ventas"}{" "}
                · {formatPrice(data.voidedAmount, data.currency)} anuladas el{" "}
                {selectedDateLabel}
              </p>
            </div>
            <Link
              className="text-sm font-medium underline-offset-4 hover:underline"
              href={`/dashboard/sales/transactions?status=VOID&range=custom&from=${data.selectedDateValue}&to=${data.selectedDateValue}`}
              prefetch={false}
            >
              Ver transacciones anuladas
            </Link>
          </div>

          <div
            className="border-border divide-border divide-y overflow-hidden
              rounded-lg border"
          >
            <div
              className="text-muted-foreground hidden grid-cols-12 gap-3 px-3.5
                py-2.5 text-xs font-medium sm:grid"
            >
              <span className="col-span-6">Motivo</span>
              <span className="col-span-3 text-right">Ventas</span>
              <span className="col-span-3 text-right">Monto</span>
            </div>
            {data.voidedByReason.map(row => (
              <div
                key={row.reason ?? "none"}
                className="flex items-center justify-between gap-3 px-3.5 py-3
                  sm:grid sm:grid-cols-12 sm:items-center"
              >
                <div className="min-w-0 space-y-0.5 sm:col-span-6">
                  <p className="truncate text-sm font-medium sm:font-normal">
                    {getVoidReasonLabel(row.reason)}
                  </p>
                  <p
                    className="text-muted-foreground text-xs tabular-nums
                      sm:hidden"
                  >
                    {row.sales} {row.sales === 1 ? "venta" : "ventas"}
                  </p>
                </div>
                <span
                  className="hidden text-right text-sm tabular-nums
                    sm:col-span-3 sm:block"
                >
                  {row.sales}
                </span>
                <span
                  className="shrink-0 text-right text-sm font-semibold
                    tabular-nums sm:col-span-3 sm:font-normal"
                >
                  {formatPrice(row.amount, data.currency)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-6 border-t pt-6">
        <div
          className="flex flex-col items-start justify-between gap-2 sm:flex-row
            sm:items-center"
        >
          <div>
            <h2 className="text-base font-semibold text-balance">
              Contexto operativo
            </h2>
            <p className="text-muted-foreground text-sm">
              Actividad por hora y distribución por tipo de orden
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={transactionsDayHref} prefetch={false}>
              Ver todas las ventas del día
              <ArrowUpRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>

        <div className="grid w-full min-w-0 gap-8 xl:grid-cols-6 xl:items-start">
          <div className="min-w-0 space-y-3 xl:col-span-4">
            <h3 className="text-sm font-semibold">Ventas por hora</h3>
            <SalesClosingHourlyChart
              hourly={data.hourly}
              currency={data.currency}
              selectedDateValue={data.selectedDateValue}
              isToday={isToday}
            />
          </div>

          <div className="min-w-0 space-y-3 xl:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">
                Ventas por tipo de orden
              </h3>
              <Badge variant="secondary">
                {data.revenueByOrderType.length}
              </Badge>
            </div>
            <div
              className="border-border divide-border divide-y overflow-hidden
                rounded-lg border"
            >
              <div
                className="text-muted-foreground hidden grid-cols-12 gap-3
                  px-3.5 py-2.5 text-xs font-medium sm:grid"
              >
                <span className="col-span-6">Tipo de orden</span>
                <span className="col-span-2 text-right">Órdenes</span>
                <span className="col-span-4 text-right">Ventas</span>
              </div>
              {data.revenueByOrderType.length === 0 ? (
                <p
                  className="text-muted-foreground px-3.5 py-6 text-center
                    text-sm"
                >
                  Sin ventas registradas.
                </p>
              ) : (
                data.revenueByOrderType.map(item => (
                  <div
                    key={item.orderType}
                    className="flex items-center justify-between gap-3 px-3.5
                      py-3 sm:grid sm:grid-cols-12 sm:items-center"
                  >
                    <div
                      className="flex min-w-0 items-center gap-2 sm:col-span-6"
                    >
                      <Badge
                        variant={
                          salesOrderTypeBadgeVariants[item.orderType] as
                            "blue" | "indigo" | "yellow"
                        }
                      >
                        {salesOrderTypeLabels[item.orderType]}
                      </Badge>
                      <span
                        className="text-muted-foreground text-xs tabular-nums
                          sm:hidden"
                      >
                        {item.orders} {item.orders === 1 ? "orden" : "órdenes"}
                      </span>
                    </div>
                    <span
                      className="hidden text-right text-sm tabular-nums
                        sm:col-span-2 sm:block"
                    >
                      {item.orders}
                    </span>
                    <span
                      className="shrink-0 text-right text-sm font-semibold
                        tabular-nums sm:col-span-4 sm:font-normal"
                    >
                      {formatPrice(item.revenue, data.currency)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
