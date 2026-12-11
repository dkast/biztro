"use client"

import { useState } from "react"
import { WalletCards } from "lucide-react"

import { chartCssVars } from "@/components/charts/chart-context"
import { Badge } from "@/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { formatPrice, type Currency } from "@/lib/currency"
import { paymentMethodLabels, type PaymentMethod } from "@/lib/types/payments"
import type { SalesCollectionBreakdown } from "@/lib/types/sales"
import { cn } from "@/lib/utils"

type CollectionMethodKey = PaymentMethod | "LEGACY"

const collectionMethodMeta: Record<
  CollectionMethodKey,
  { label: string; color: string }
> = {
  CASH: { label: paymentMethodLabels.CASH, color: chartCssVars.chart1 },
  CARD: { label: paymentMethodLabels.CARD, color: chartCssVars.chart2 },
  TRANSFER: { label: paymentMethodLabels.TRANSFER, color: chartCssVars.chart3 },
  CODI: { label: paymentMethodLabels.CODI, color: chartCssVars.chart4 },
  VOUCHER: { label: paymentMethodLabels.VOUCHER, color: chartCssVars.chart5 },
  LEGACY: { label: "Pago histórico", color: chartCssVars.foregroundMuted }
}

const shareFormatter = new Intl.NumberFormat("es-MX", {
  style: "percent",
  minimumFractionDigits: 0,
  maximumFractionDigits: 1
})

function aggregateByMethod(breakdown: SalesCollectionBreakdown[]) {
  const byMethod = new Map<
    CollectionMethodKey,
    {
      method: CollectionMethodKey
      amount: number
      payments: number
    }
  >()

  for (const row of breakdown) {
    if (row.amount <= 0) continue
    const current = byMethod.get(row.method) ?? {
      method: row.method,
      amount: 0,
      payments: 0
    }
    current.amount += row.amount
    current.payments += row.payments
    byMethod.set(row.method, current)
  }

  const items = [...byMethod.values()].sort((a, b) => b.amount - a.amount)
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0)
  const totalPayments = items.reduce((sum, item) => sum + item.payments, 0)

  return {
    totalAmount,
    totalPayments,
    items: items.map(item => ({
      ...item,
      ...collectionMethodMeta[item.method],
      share: totalAmount > 0 ? item.amount / totalAmount : 0
    }))
  }
}

export function SalesClosingCollections({
  breakdown,
  currency,
  totalCollected,
  saleCollections,
  receivableCollections
}: {
  breakdown: SalesCollectionBreakdown[]
  currency: Currency
  totalCollected: number
  saleCollections: number
  receivableCollections: number
}) {
  const [activeMethod, setActiveMethod] = useState<CollectionMethodKey | null>(
    null
  )
  const summary = aggregateByMethod(breakdown)

  if (summary.items.length === 0 || summary.totalAmount <= 0) {
    return (
      <Empty className="border-border min-h-48 rounded-lg border p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <WalletCards />
          </EmptyMedia>
          <EmptyTitle>Sin cobros en esta fecha</EmptyTitle>
          <EmptyDescription>
            Los cobros de ventas y abonos de cartera aparecerán aquí cuando se
            registren.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div
      className="border-border bg-card flex flex-col gap-5 rounded-lg border p-4
        sm:p-5"
    >
      <div
        className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline
          sm:justify-between"
      >
        <div className="flex items-baseline gap-2.5">
          <span
            className="text-foreground text-xl font-semibold tabular-nums
              sm:text-2xl"
          >
            {formatPrice(totalCollected, currency)}
          </span>
          <span className="text-muted-foreground text-xs tabular-nums">
            {summary.totalPayments}{" "}
            {summary.totalPayments === 1 ? "cobro" : "cobros"}
          </span>
        </div>
        <p className="text-muted-foreground text-xs tabular-nums sm:text-sm">
          Cobros de venta:{" "}
          <span className="text-foreground font-medium">
            {formatPrice(saleCollections, currency)}
          </span>
          {receivableCollections > 0 && (
            <>
              {" · "}Abonos de cartera:{" "}
              <span className="text-foreground font-medium">
                {formatPrice(receivableCollections, currency)}
              </span>
            </>
          )}
        </p>
      </div>

      <div className="space-y-3">
        <div
          role="img"
          aria-label="Distribución porcentual de cobros por método de pago"
          className="bg-muted flex h-3 w-full gap-0.5 overflow-hidden
            rounded-md"
        >
          {summary.items.map(item => {
            const isDimmed =
              activeMethod !== null && activeMethod !== item.method

            return (
              <button
                key={item.method}
                type="button"
                aria-label={`${item.label}: ${formatPrice(item.amount, currency)} (${shareFormatter.format(item.share)})`}
                onMouseEnter={() => setActiveMethod(item.method)}
                onMouseLeave={() => setActiveMethod(null)}
                onFocus={() => setActiveMethod(item.method)}
                onBlur={() => setActiveMethod(null)}
                onClick={() =>
                  setActiveMethod(current =>
                    current === item.method ? null : item.method
                  )
                }
                className={cn(
                  `h-full cursor-pointer transition-opacity focus-visible:ring-2
                  focus-visible:outline-none`,
                  isDimmed ? "opacity-35" : "opacity-100"
                )}
                style={{
                  width: `${Math.max(item.share * 100, 1.5)}%`,
                  backgroundColor: item.color
                }}
              />
            )
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          {summary.items.map(item => {
            const isActive = activeMethod === item.method
            const isDimmed =
              activeMethod !== null && activeMethod !== item.method

            return (
              <button
                key={item.method}
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActiveMethod(item.method)}
                onMouseLeave={() => setActiveMethod(null)}
                onFocus={() => setActiveMethod(item.method)}
                onBlur={() => setActiveMethod(null)}
                onClick={() =>
                  setActiveMethod(current =>
                    current === item.method ? null : item.method
                  )
                }
                className={cn(
                  `border-border/80 hover:bg-muted/50 focus-visible:ring-ring
                  inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5
                  text-xs transition-colors focus-visible:ring-2
                  focus-visible:outline-none`,
                  isActive && "border-border bg-muted/60",
                  isDimmed && "opacity-60"
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium">{item.label}</span>
                <span className="text-muted-foreground tabular-nums">
                  {shareFormatter.format(item.share)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Mobile stacked reconciliation cards */}
      <div
        className="border-border divide-border divide-y rounded-lg border
          sm:hidden"
      >
        {breakdown.map(row => {
          const meta = collectionMethodMeta[row.method]
          const isDimmed = activeMethod !== null && activeMethod !== row.method
          const isActive = activeMethod === row.method

          return (
            <div
              key={`${row.method}-${row.origin}`}
              className={cn(
                `flex items-center justify-between gap-3 px-3.5 py-3
                transition-opacity`,
                isActive && "bg-muted/40",
                isDimmed && "opacity-50"
              )}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="truncate text-sm font-medium">
                    {meta.label}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant={row.origin === "RECEIVABLE" ? "blue" : "secondary"}
                  >
                    {row.origin === "RECEIVABLE"
                      ? "Abono de cartera"
                      : "Cobro de venta"}
                  </Badge>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {row.payments} {row.payments === 1 ? "pago" : "pagos"}
                  </span>
                </div>
              </div>
              <span className="shrink-0 text-sm font-semibold tabular-nums">
                {formatPrice(row.amount, currency)}
              </span>
            </div>
          )
        })}
        <div
          className="bg-muted/30 flex items-center justify-between gap-3 px-3.5
            py-3 text-sm font-semibold"
        >
          <span>Total cobrado</span>
          <span className="tabular-nums">
            {formatPrice(totalCollected, currency)}
          </span>
        </div>
      </div>

      {/* Desktop structured reconciliation table */}
      <div
        className="border-border hidden overflow-hidden rounded-lg border
          sm:block"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="h-9 px-3">Método</TableHead>
              <TableHead className="h-9 px-3">Origen</TableHead>
              <TableHead className="h-9 px-3 text-right">Pagos</TableHead>
              <TableHead className="h-9 px-3 text-right">Monto</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {breakdown.map(row => {
              const meta = collectionMethodMeta[row.method]
              const isDimmed =
                activeMethod !== null && activeMethod !== row.method
              const isActive = activeMethod === row.method

              return (
                <TableRow
                  key={`${row.method}-${row.origin}`}
                  onMouseEnter={() => setActiveMethod(row.method)}
                  onMouseLeave={() => setActiveMethod(null)}
                  className={cn(
                    "transition-opacity",
                    isActive && "bg-muted/40",
                    isDimmed && "opacity-50"
                  )}
                >
                  <TableCell className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      {meta.label}
                    </span>
                  </TableCell>
                  <TableCell className="px-3 py-2.5">
                    <Badge
                      variant={
                        row.origin === "RECEIVABLE" ? "blue" : "secondary"
                      }
                    >
                      {row.origin === "RECEIVABLE"
                        ? "Abono de cartera"
                        : "Cobro de venta"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-3 py-2.5 text-right tabular-nums">
                    {row.payments}
                  </TableCell>
                  <TableCell
                    className="px-3 py-2.5 text-right font-medium tabular-nums"
                  >
                    {formatPrice(row.amount, currency)}
                  </TableCell>
                </TableRow>
              )
            })}
            <TableRow className="bg-muted/30 font-semibold">
              <TableCell className="px-3 py-2.5" colSpan={3}>
                Total cobrado
              </TableCell>
              <TableCell className="px-3 py-2.5 text-right tabular-nums">
                {formatPrice(totalCollected, currency)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
