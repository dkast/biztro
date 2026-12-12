import NumberFlow, { type Format } from "@number-flow/react"
import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

import { SalesClosingCashDrawer } from "@/components/sales/sales-closing-cash-drawer"
import { SalesClosingCollectionsPieChart } from "@/components/sales/sales-closing-collections-pie-chart"
import { SalesClosingHourlyChart } from "@/components/sales/sales-closing-hourly-chart"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Item, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { formatPrice } from "@/lib/currency"
import { roundClosingCurrency } from "@/lib/sales-closing-cash"
import { formatSalesClosingDateLongLabel } from "@/lib/sales-closing-date"
import { paymentMethodLabels } from "@/lib/types/payments"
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

function getPaymentMethodLabel(method: string) {
  return method === "LEGACY"
    ? "Pago histórico"
    : paymentMethodLabels[method as keyof typeof paymentMethodLabels]
}

export function SalesClosingReport({ data }: { data: SalesClosingData }) {
  const selectedDateLabel =
    formatSalesClosingDateLongLabel(data.selectedDateValue) ||
    "la fecha seleccionada"
  const summaryItems = getSummaryItems(data)
  const transactionsDayHref = `/dashboard/sales/transactions?range=custom&from=${data.selectedDateValue}&to=${data.selectedDateValue}`
  const currencyLocale = data.currency === "MXN" ? "es-MX" : "en-US"
  const currencyFormat: Format = {
    style: "currency",
    currency: data.currency,
    currencyDisplay: "symbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }

  return (
    <div className="flex flex-col gap-8 pb-6 sm:gap-10">
      <SalesClosingCashDrawer
        key={data.selectedDateValue}
        closingDate={data.selectedDateValue}
        currency={data.currency}
        recordedCashCollected={data.recordedCashCollected}
        cashClosing={data.cashClosing}
      />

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
                  <NumberFlow
                    aria-label={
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

        <div className="grid w-full min-w-0 gap-6 xl:grid-cols-5 xl:items-start">
          <div className="min-w-0 xl:col-span-2">
            <SalesClosingCollectionsPieChart
              chart={data.collectionChart}
              currency={data.currency}
            />
          </div>

          <div
            className="border-border min-w-0 overflow-hidden rounded-lg border
              xl:col-span-3"
          >
            <Table className="min-w-120">
              <TableHeader>
                <TableRow>
                  <TableHead className="h-9 px-3">Método</TableHead>
                  <TableHead className="h-9 px-3">Origen</TableHead>
                  <TableHead className="h-9 px-3 text-right">Pagos</TableHead>
                  <TableHead className="h-9 px-3 text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.collectionBreakdown.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-muted-foreground px-3 py-6 text-center"
                    >
                      No hubo cobros en esta fecha.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.collectionBreakdown.map(row => (
                    <TableRow key={`${row.method}-${row.origin}`}>
                      <TableCell className="px-3 py-2.5">
                        {getPaymentMethodLabel(row.method)}
                      </TableCell>
                      <TableCell className="text-muted-foreground px-3 py-2.5">
                        {row.origin === "RECEIVABLE"
                          ? "Abono de cartera"
                          : "Cobro de venta"}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right tabular-nums">
                        {row.payments}
                      </TableCell>
                      <TableCell className="px-3 py-2.5 text-right tabular-nums">
                        {formatPrice(row.amount, data.currency)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {data.collectionBreakdown.length > 0 && (
                  <TableRow className="bg-muted/30 font-medium">
                    <TableCell className="px-3 py-2.5" colSpan={3}>
                      Total cobrado
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-right tabular-nums">
                      {formatPrice(data.todayCollected, data.currency)}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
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
          <div className="border-border overflow-hidden rounded-lg border">
            <Table className="min-w-88">
              <TableHeader>
                <TableRow>
                  <TableHead className="h-9 px-3">Motivo</TableHead>
                  <TableHead className="h-9 px-3 text-right">Ventas</TableHead>
                  <TableHead className="h-9 px-3 text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.voidedByReason.map(row => (
                  <TableRow key={row.reason ?? "none"}>
                    <TableCell className="px-3 py-2.5">
                      {getVoidReasonLabel(row.reason)}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-right tabular-nums">
                      {row.sales}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-right tabular-nums">
                      {formatPrice(row.amount, data.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
            <div className="border-border overflow-hidden rounded-lg border">
              <Table className="min-w-88">
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-9 px-3">Tipo de orden</TableHead>
                    <TableHead className="h-9 px-3 text-right">
                      Órdenes
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right">
                      Ventas
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.revenueByOrderType.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-muted-foreground px-3 py-6 text-center"
                      >
                        Sin ventas registradas.
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.revenueByOrderType.map(item => (
                      <TableRow key={item.orderType}>
                        <TableCell className="px-3 py-2.5">
                          <Badge
                            variant={
                              salesOrderTypeBadgeVariants[item.orderType] as
                                "blue" | "indigo" | "yellow"
                            }
                          >
                            {salesOrderTypeLabels[item.orderType]}
                          </Badge>
                        </TableCell>
                        <TableCell
                          className="px-3 py-2.5 text-right tabular-nums"
                        >
                          {item.orders}
                        </TableCell>
                        <TableCell
                          className="px-3 py-2.5 text-right tabular-nums"
                        >
                          {formatPrice(item.revenue, data.currency)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
