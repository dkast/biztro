"use client"

import { BarChart3, Plus } from "lucide-react"
import Link from "next/link"

import { Bar } from "@/components/charts/bar"
import { BarChart } from "@/components/charts/bar-chart"
import { BarXAxis } from "@/components/charts/bar-x-axis"
import { chartCssVars, useYScale } from "@/components/charts/chart-context"
import { Grid } from "@/components/charts/grid"
import { ChartTooltip } from "@/components/charts/tooltip/chart-tooltip"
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
import type { SalesDashboardPeriod } from "@/lib/sales-dashboard-period"
import type { SalesChartBucket } from "@/lib/types/sales"

function formatCompactAxisCurrency(value: number, currency: Currency) {
  const locales = currency === "MXN" ? "es-MX" : "en-US"
  return new Intl.NumberFormat(locales, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    notation: Math.abs(value) >= 1000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 1000 ? 1 : 0
  }).format(value)
}

function SalesRevenueYAxis({ currency }: { currency: Currency }) {
  const yScale = useYScale()
  const ticks = yScale.ticks?.(4) ?? []

  if (ticks.length === 0) {
    return null
  }

  return (
    <g aria-hidden="true" pointerEvents="none">
      {ticks.map(tick => (
        <text
          key={tick}
          className="fill-muted-foreground text-xs tabular-nums"
          dominantBaseline="middle"
          textAnchor="end"
          x={-10}
          y={yScale(tick) ?? 0}
        >
          {formatCompactAxisCurrency(tick, currency)}
        </text>
      ))}
    </g>
  )
}

SalesRevenueYAxis.displayName = "YAxis"

export function SalesRevenueChart({
  chart,
  currency,
  period,
  showCreditBreakdown = false
}: {
  chart: SalesChartBucket[]
  currency: Currency
  period: SalesDashboardPeriod
  showCreditBreakdown?: boolean
}) {
  const hasSales = chart.some(bucket => bucket.sales > 0)

  if (!hasSales) {
    return (
      <Empty className="border-border min-h-72 rounded-lg border p-6 md:p-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BarChart3 />
          </EmptyMedia>
          <EmptyTitle>Sin ventas en este periodo</EmptyTitle>
          <EmptyDescription>
            Cambia el filtro o registra nuevas ventas para ver la tendencia.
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
    <div className="space-y-3">
      <BarChart
        data={chart}
        xDataKey="label"
        ariaLabel={
          showCreditBreakdown
            ? "Gráfico de ventas: pagado al vender y crédito generado"
            : "Gráfico de ventas del periodo"
        }
        aspectRatio="4 / 1"
        mobileAspectRatio="4 / 3"
        className="min-h-64 sm:min-h-0"
        margin={{ top: 20, right: 16, bottom: 36, left: 60 }}
        mobileMargin={{ top: 16, right: 12, bottom: 32, left: 50 }}
        revealSignature={period}
        stacked={showCreditBreakdown}
        stackGap={showCreditBreakdown ? 2 : 0}
      >
        <Grid horizontal numTicksRows={4} />
        {showCreditBreakdown ? (
          <>
            <Bar
              dataKey="paidAtSale"
              fill={chartCssVars.linePrimary}
              lineCap={3}
              stackGap={2}
            />
            <Bar
              dataKey="creditGenerated"
              fill={chartCssVars.lineSecondary}
              lineCap={3}
              stackGap={2}
            />
          </>
        ) : (
          <Bar dataKey="sales" fill={chartCssVars.linePrimary} lineCap={3} />
        )}
        <SalesRevenueYAxis currency={currency} />
        <BarXAxis
          maxLabels={period === "7d" ? 7 : 12}
          showAllLabels={period === "7d"}
        />
        <ChartTooltip
          showDatePill={true}
          showDots={false}
          content={({ point }) => {
            const label = String(point.label ?? "")
            const sales = typeof point.sales === "number" ? point.sales : 0
            const paidAtSale =
              typeof point.paidAtSale === "number" ? point.paidAtSale : 0
            const creditGenerated =
              typeof point.creditGenerated === "number"
                ? point.creditGenerated
                : 0
            const orders = typeof point.orders === "number" ? point.orders : 0

            return (
              <div className="px-3 py-2 text-sm tabular-nums">
                <div className="font-medium">{label}</div>
                <div className="mt-1 flex flex-col gap-0.5">
                  <span className="font-medium">
                    Ventas: {formatPrice(sales, currency)}
                  </span>
                  {showCreditBreakdown && (
                    <>
                      <span className="text-chart-tooltip-muted">
                        Pagado al vender: {formatPrice(paidAtSale, currency)}
                      </span>
                      <span className="text-chart-tooltip-muted">
                        Crédito generado:{" "}
                        {formatPrice(creditGenerated, currency)}
                      </span>
                    </>
                  )}
                  <span className="text-chart-tooltip-muted">
                    {orders} {orders === 1 ? "venta" : "ventas"}
                  </span>
                </div>
              </div>
            )
          }}
        />
      </BarChart>
      {showCreditBreakdown && (
        <div className="flex flex-wrap gap-x-4 gap-y-2 px-1 text-xs">
          <span
            className="text-muted-foreground inline-flex items-center gap-1.5"
          >
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ backgroundColor: chartCssVars.linePrimary }}
            />
            Pagado al vender
          </span>
          <span
            className="text-muted-foreground inline-flex items-center gap-1.5"
          >
            <span
              aria-hidden
              className="size-2 rounded-full"
              style={{ backgroundColor: chartCssVars.lineSecondary }}
            />
            Crédito generado
          </span>
        </div>
      )}
    </div>
  )
}
