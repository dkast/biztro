"use client"

import { useMemo, useState } from "react"
import NumberFlow from "@number-flow/react"

import { chartCssVars } from "@/components/charts/chart-context"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { formatPrice, type Currency } from "@/lib/currency"
import type { SalesBestSeller } from "@/lib/types/sales"
import { cn } from "@/lib/utils"

const bestSellerMetricOptions = [
  {
    value: "quantity",
    label: "Unidades"
  },
  {
    value: "revenue",
    label: "Monto vendido"
  }
] as const

const bestSellerSegmentColors = [
  chartCssVars.chart1,
  chartCssVars.chart2,
  chartCssVars.chart3,
  chartCssVars.chart4,
  chartCssVars.chart5
] as const

const BEST_SELLER_LIMIT = 5

type BestSellerMetric = (typeof bestSellerMetricOptions)[number]["value"]

type BestSellerRankItem = SalesBestSeller & {
  color: string
  value: number
  share: number
  barRatio: number
}

type SalesBestSellersPieChartProps = {
  bestSellers: SalesBestSeller[]
  currency: Currency
  periodTotalUnits: number
  periodSales: number
}

function formatUnits(value: number, locales: string) {
  const formatted = new Intl.NumberFormat(locales, {
    maximumFractionDigits: 0
  }).format(value)
  return `${formatted} ${value === 1 ? "unidad" : "unidades"}`
}

function formatMetricValue({
  value,
  metric,
  currency,
  locales
}: {
  value: number
  metric: BestSellerMetric
  currency: Currency
  locales: string
}) {
  if (metric === "revenue") {
    return formatPrice(value, currency)
  }

  return formatUnits(value, locales)
}

function formatShare(share: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "percent",
    minimumFractionDigits: share > 0 && share < 0.1 ? 1 : 0,
    maximumFractionDigits: 1
  }).format(share)
}

function compareBestSellers(
  a: SalesBestSeller,
  b: SalesBestSeller,
  metric: BestSellerMetric
) {
  if (metric === "quantity") {
    if (b.quantity !== a.quantity) return b.quantity - a.quantity
    if (b.revenue !== a.revenue) return b.revenue - a.revenue
  } else {
    if (b.revenue !== a.revenue) return b.revenue - a.revenue
    if (b.quantity !== a.quantity) return b.quantity - a.quantity
  }

  return a.productName.localeCompare(b.productName)
}

export function SalesBestSellersPieChart({
  bestSellers,
  currency,
  periodTotalUnits,
  periodSales
}: SalesBestSellersPieChartProps) {
  const [metric, setMetric] = useState<BestSellerMetric>("quantity")
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const locales = currency === "MXN" ? "es-MX" : "en-US"

  const ranked = useMemo(() => {
    const sorted = [...bestSellers]
      .sort((a, b) => compareBestSellers(a, b, metric))
      .slice(0, BEST_SELLER_LIMIT)

    const topFiveTotal = sorted.reduce(
      (sum, item) =>
        sum + (metric === "quantity" ? item.quantity : item.revenue),
      0
    )
    const periodDenominator =
      metric === "quantity"
        ? Math.max(periodTotalUnits, topFiveTotal)
        : Math.max(periodSales, topFiveTotal)
    const maxValue = sorted.reduce(
      (max, item) =>
        Math.max(max, metric === "quantity" ? item.quantity : item.revenue),
      0
    )

    const items: BestSellerRankItem[] = sorted.map((item, index) => {
      const value = metric === "quantity" ? item.quantity : item.revenue
      return {
        ...item,
        color: bestSellerSegmentColors[index] ?? bestSellerSegmentColors[0],
        value,
        share: periodDenominator > 0 ? value / periodDenominator : 0,
        barRatio: maxValue > 0 ? value / maxValue : 0
      }
    })

    const topFiveShare =
      periodDenominator > 0 ? topFiveTotal / periodDenominator : 0

    return {
      items,
      topFiveTotal,
      topFiveShare,
      leadingItem: items[0] ?? null
    }
  }, [bestSellers, metric, periodSales, periodTotalUnits])

  const activeItem =
    activeIndex === null ? null : (ranked.items[activeIndex] ?? null)
  const summaryValue = activeItem?.value ?? ranked.topFiveTotal
  const summaryTitle = activeItem
    ? activeItem.productName
    : `Top ${ranked.items.length} del periodo`
  const summaryMeta = activeItem
    ? `${
        metric === "revenue"
          ? formatUnits(activeItem.quantity, locales)
          : formatPrice(activeItem.revenue, currency)
      } · ${formatShare(activeItem.share)} del total`
    : `${formatShare(ranked.topFiveShare)} del total del periodo`

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex min-h-9.5 flex-col items-start gap-3 sm:flex-row
          sm:items-center sm:justify-between"
      >
        <h2 className="text-base font-semibold text-balance">
          Productos más vendidos
        </h2>

        <ToggleGroup
          value={[metric]}
          onValueChange={([value]) => {
            if (value === "quantity" || value === "revenue") {
              setMetric(value)
              setActiveIndex(null)
            }
          }}
          aria-label="Cambiar métrica de productos más vendidos"
          className="bg-muted grid w-full grid-cols-2 gap-1 rounded-lg p-0.75
            sm:inline-flex sm:w-auto sm:flex-nowrap"
          variant="default"
          size="sm"
        >
          {bestSellerMetricOptions.map(option => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              aria-label={`Mostrar ${option.label.toLowerCase()}`}
              className="text-foreground/70 hover:text-foreground
                data-pressed:bg-background data-pressed:text-foreground
                rounded-lg border border-transparent px-3 shadow-none
                hover:bg-transparent data-pressed:shadow-sm"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div
        className="border-border/80 flex flex-col gap-4 rounded-lg border p-4
          sm:p-5"
      >
        <div
          className="flex flex-wrap items-baseline justify-between gap-x-4
            gap-y-1.5"
        >
          <div className="min-w-0">
            <p className="text-muted-foreground truncate text-xs font-medium">
              {summaryTitle}
            </p>
            <NumberFlow
              aria-label={formatMetricValue({
                value: summaryValue,
                metric,
                currency,
                locales
              })}
              className="text-foreground mt-1 text-2xl leading-none
                font-semibold tabular-nums"
              value={summaryValue}
              locales={locales}
              format={
                metric === "revenue"
                  ? {
                      style: "currency",
                      currency,
                      currencyDisplay: "symbol",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2
                    }
                  : {
                      maximumFractionDigits: 0
                    }
              }
              suffix={metric === "quantity" ? " u." : ` ${currency}`}
            />
          </div>
          <p className="text-muted-foreground text-xs tabular-nums">
            {summaryMeta}
          </p>
        </div>

        {ranked.leadingItem && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="border-success/25 bg-success/10 text-success-foreground
                inline-flex items-center rounded-full border px-2.5 py-0.5
                text-xs font-medium tabular-nums"
            >
              Lidera {ranked.leadingItem.productName} ·{" "}
              {formatShare(ranked.leadingItem.share)}
            </span>
          </div>
        )}

        <ul className="flex flex-col gap-2">
          {ranked.items.map((item, index) => {
            const isSelected = activeIndex === index
            const isDimmed = activeIndex !== null && activeIndex !== index
            const secondaryLabel =
              metric === "revenue"
                ? formatUnits(item.quantity, locales)
                : formatPrice(item.revenue, currency)

            return (
              <li key={item.productName}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setActiveIndex(current =>
                      current === index ? null : index
                    )
                  }
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onFocus={() => setActiveIndex(index)}
                  onBlur={() => setActiveIndex(null)}
                  className={cn(
                    `border-border/70 hover:bg-muted/50 focus-visible:ring-ring
                    flex w-full flex-col gap-2 rounded-md border px-3 py-2.5
                    text-left transition focus-visible:ring-2
                    focus-visible:outline-none`,
                    isSelected && "border-primary/40 bg-muted/60",
                    isDimmed && "opacity-60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="text-muted-foreground w-5 shrink-0 text-xs
                          font-semibold tabular-nums"
                      >
                        #{index + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span
                        className="text-foreground truncate text-sm font-medium"
                      >
                        {item.productName}
                      </span>
                    </div>
                    <span
                      className="text-foreground shrink-0 text-sm font-semibold
                        tabular-nums"
                    >
                      {formatMetricValue({
                        value: item.value,
                        metric,
                        currency,
                        locales
                      })}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="bg-muted h-1.5 w-full overflow-hidden
                      rounded-full"
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(item.barRatio * 100, 3)}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>

                  <div
                    className="text-muted-foreground flex items-center
                      justify-between gap-2 text-xs tabular-nums"
                  >
                    <span>{secondaryLabel}</span>
                    <span>{formatShare(item.share)} del total</span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
