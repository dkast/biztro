"use client"

import { useState } from "react"
import { Plus, WalletCards } from "lucide-react"
import Link from "next/link"

import { chartCssVars } from "@/components/charts/chart-context"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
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

function aggregateBreakdownByMethod(
  breakdown: SalesCollectionBreakdown[] = []
) {
  const byMethod = new Map<
    CollectionMethodKey,
    {
      method: CollectionMethodKey
      amount: number
      payments: number
      saleAmount: number
      receivableAmount: number
    }
  >()

  for (const row of breakdown) {
    if (row.amount <= 0) continue
    const current = byMethod.get(row.method) ?? {
      method: row.method,
      amount: 0,
      payments: 0,
      saleAmount: 0,
      receivableAmount: 0
    }
    current.amount += row.amount
    current.payments += row.payments
    if (row.origin === "RECEIVABLE") {
      current.receivableAmount += row.amount
    } else {
      current.saleAmount += row.amount
    }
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

export function SalesCollectionsChart({
  breakdown = [],
  currency,
  saleCollections,
  receivableCollections
}: {
  breakdown?: SalesCollectionBreakdown[]
  currency: Currency
  saleCollections: number
  receivableCollections: number
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const summary = aggregateBreakdownByMethod(breakdown)

  if (summary.items.length === 0 || summary.totalAmount <= 0) {
    return (
      <Empty className="border-border min-h-60 rounded-lg border p-6 md:p-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <WalletCards />
          </EmptyMedia>
          <EmptyTitle>Sin cobros en este periodo</EmptyTitle>
          <EmptyDescription>
            Los cobros y abonos aparecerán aquí cuando se registren.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" asChild>
            <Link href="/dashboard/sales/new">
              <Plus data-icon="inline-start" />
              Registrar venta
            </Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div
      className="border-border/80 flex flex-col gap-5 rounded-lg border p-4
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
            {formatPrice(summary.totalAmount, currency)}
          </span>
          <span className="text-muted-foreground text-xs tabular-nums">
            {summary.totalPayments}{" "}
            {summary.totalPayments === 1 ? "cobro" : "cobros"}
          </span>
        </div>
        <p className="text-muted-foreground text-xs tabular-nums sm:text-sm">
          Cobros de ventas:{" "}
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

      <div
        role="img"
        aria-label="Distribución porcentual de cobros por método de pago"
        className="bg-muted flex h-3 w-full gap-0.5 overflow-hidden rounded-md"
      >
        {summary.items.map((item, index) => {
          const isDimmed = activeIndex !== null && activeIndex !== index
          return (
            <button
              key={item.method}
              type="button"
              aria-label={`${item.label}: ${formatPrice(item.amount, currency)} (${shareFormatter.format(item.share)})`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
              onClick={() =>
                setActiveIndex(current => (current === index ? null : index))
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

      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {summary.items.map((item, index) => {
          const isActive = activeIndex === index
          const isDimmed = activeIndex !== null && activeIndex !== index

          return (
            <li key={item.method}>
              <button
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
                onClick={() =>
                  setActiveIndex(current => (current === index ? null : index))
                }
                className={cn(
                  `border-border/70 hover:bg-muted/50 focus-visible:ring-ring
                  flex w-full flex-col gap-1.5 rounded-md border px-3.5 py-3
                  text-left transition-colors focus-visible:ring-2
                  focus-visible:outline-none`,
                  isActive && "border-border bg-muted/60",
                  isDimmed && "opacity-60"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex min-w-0 items-center gap-2 text-sm
                      font-medium"
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span
                    className="text-muted-foreground shrink-0 text-xs
                      font-medium tabular-nums"
                  >
                    {shareFormatter.format(item.share)}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className="text-foreground text-base font-semibold
                      tabular-nums"
                  >
                    {formatPrice(item.amount, currency)}
                  </span>
                  <span className="text-muted-foreground text-xs tabular-nums">
                    {item.payments} {item.payments === 1 ? "cobro" : "cobros"}
                  </span>
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
