"use client"

import { Clock } from "lucide-react"

import { Bar } from "@/components/charts/bar"
import { BarChart } from "@/components/charts/bar-chart"
import { BarXAxis } from "@/components/charts/bar-x-axis"
import { chartCssVars, useYScale } from "@/components/charts/chart-context"
import { Grid } from "@/components/charts/grid"
import { ChartTooltip } from "@/components/charts/tooltip/chart-tooltip"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
import { formatPrice, type Currency } from "@/lib/currency"
import { formatSalesClosingShortDateLabel } from "@/lib/sales-closing-date"
import type { SalesClosingHourlyBucket } from "@/lib/types/sales"

function SalesClosingHourlyYAxis({ currency }: { currency: Currency }) {
  const yScale = useYScale()
  const ticks = yScale.ticks?.(3) ?? []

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
          x={-12}
          y={yScale(tick) ?? 0}
        >
          {formatPrice(tick, currency)}
        </text>
      ))}
    </g>
  )
}

SalesClosingHourlyYAxis.displayName = "YAxis"

export function SalesClosingHourlyChart({
  hourly,
  currency,
  selectedDateValue,
  isToday = false
}: {
  hourly: SalesClosingHourlyBucket[]
  currency: Currency
  selectedDateValue: string
  isToday?: boolean
}) {
  const hasSales = hourly.some(bucket => bucket.todayOrders > 0)
  const tooltipDateLabel = isToday
    ? "Hoy"
    : formatSalesClosingShortDateLabel(selectedDateValue) || selectedDateValue

  if (!hasSales) {
    return (
      <Empty className="min-h-40 rounded-none border-0 p-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Clock />
          </EmptyMedia>
          <EmptyTitle>Sin ventas por hora</EmptyTitle>
          <EmptyDescription>
            Cuando haya ventas verás las horas con más actividad.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="space-y-2">
      <div
        className="text-muted-foreground flex flex-wrap items-center gap-x-4
          gap-y-1 text-xs"
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 rounded-xs"
            style={{ backgroundColor: chartCssVars.linePrimary }}
          />
          Barras: ventas por hora
        </span>
        <span>Pasa el cursor o toca una barra para ver lo cobrado</span>
      </div>
      <BarChart
        data={hourly}
        xDataKey="label"
        aspectRatio="5 / 1"
        mobileAspectRatio="4 / 3"
        className="min-h-40 sm:min-h-0"
        margin={{ top: 16, right: 12, bottom: 28, left: 88 }}
      >
        <SalesClosingHourlyYAxis currency={currency} />
        <Grid horizontal numTicksRows={3} />
        <Bar
          dataKey="todayRevenue"
          fill={chartCssVars.linePrimary}
          lineCap={3}
        />
        <BarXAxis showAllLabels maxLabels={hourly.length} />
        <ChartTooltip
          showDatePill={true}
          showDots={false}
          content={({ point }) => {
            const label = String(point.label ?? "")
            const todayOrders =
              typeof point.todayOrders === "number" ? point.todayOrders : 0
            const todayRevenue =
              typeof point.todayRevenue === "number" ? point.todayRevenue : 0
            const todayCollected =
              typeof point.todayCollected === "number"
                ? point.todayCollected
                : 0

            return (
              <div className="rounded-md px-3 py-2 text-sm shadow-sm">
                <div className="font-medium">{label}</div>
                <div className="mt-1 flex flex-col gap-1 text-gray-400">
                  <span className="tabular-nums">
                    {tooltipDateLabel}: {todayOrders}{" "}
                    {todayOrders === 1 ? "venta" : "ventas"} ·{" "}
                    {formatPrice(todayRevenue, currency)}
                  </span>
                  <span className="tabular-nums">
                    Cobrado: {formatPrice(todayCollected, currency)}
                  </span>
                </div>
              </div>
            )
          }}
        />
      </BarChart>
    </div>
  )
}
