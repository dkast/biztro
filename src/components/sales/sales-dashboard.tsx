import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CircleDollarSign,
  Plus,
  ShoppingCart,
  TrendingDown,
  TrendingUp,
  WalletCards
} from "lucide-react"
import Link from "next/link"

import InfoHelper from "@/components/dashboard/info-helper"
import { SalesBestSellersPieChart } from "@/components/sales/sales-best-sellers-pie-chart"
import { SalesCollectionsChart } from "@/components/sales/sales-collections-chart"
import { SalesDashboardPeriodFilter } from "@/components/sales/sales-dashboard-period-filter"
import { SalesKpiAmount } from "@/components/sales/sales-kpi-amount"
import { SalesRecentSaleRow } from "@/components/sales/sales-recent-sale-row"
import { SalesRevenueChart } from "@/components/sales/sales-revenue-chart"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
import {
  Item,
  ItemContent,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from "@/components/ui/item"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { formatPrice } from "@/lib/currency"
import { salesDashboardPeriodRangeLabels } from "@/lib/sales-dashboard-period"
import { type SalesDashboardData } from "@/lib/types/sales"
import { cn } from "@/lib/utils"

const periodTrendPercentFormatter = new Intl.NumberFormat("es-MX", {
  style: "percent",
  signDisplay: "exceptZero",
  maximumFractionDigits: 0
})

type PeriodTrend = {
  label: string
  tone: string
  icon: typeof TrendingUp
}

function getPeriodTrend(
  currentValue: number,
  previousValue: number
): PeriodTrend | null {
  if (previousValue <= 0) {
    if (currentValue <= 0) return null
    return {
      label: "Nuevo vs. periodo ant.",
      tone: "text-success-foreground",
      icon: TrendingUp
    }
  }

  const change = (currentValue - previousValue) / previousValue

  if (Math.abs(change) < 0.005) {
    return null
  }

  const label = `${periodTrendPercentFormatter.format(change)} vs. periodo ant.`

  return change > 0
    ? {
        label,
        tone: "text-success-foreground",
        icon: TrendingUp
      }
    : {
        label,
        tone: "text-warning-foreground",
        icon: TrendingDown
      }
}

type SalesDashboardKpiItem = {
  title: string
  helpText?: string
  value: number
  ariaLabel: string
  icon: typeof Banknote
  format?: Intl.NumberFormatOptions
  locales: string
  suffix?: string
  trend: PeriodTrend | null
}

function getKpiItems(data: SalesDashboardData) {
  const locales = data.currency === "MXN" ? "es-MX" : "en-US"
  const previous = data.previousPeriod
  const currencyFormat = {
    style: "currency",
    currency: data.currency,
    currencyDisplay: "symbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  } satisfies Intl.NumberFormatOptions

  return [
    {
      title: "Ventas",
      helpText:
        "Total vendido en el periodo (base devengada), incluidas ventas a crédito.",
      value: data.periodSales,
      ariaLabel: formatPrice(data.periodSales, data.currency),
      icon: Banknote,
      locales,
      format: currencyFormat,
      suffix: ` ${data.currency}`,
      trend: previous ? getPeriodTrend(data.periodSales, previous.sales) : null
    },
    {
      title: "Cobrado",
      helpText:
        "Dinero recibido en caja o banco durante el periodo, incluidos abonos de cartera.",
      value: data.periodCollected,
      ariaLabel: formatPrice(data.periodCollected, data.currency),
      icon: WalletCards,
      locales,
      format: currencyFormat,
      suffix: ` ${data.currency}`,
      trend: previous
        ? getPeriodTrend(data.periodCollected, previous.collected)
        : null
    },
    {
      title: "Órdenes",
      value: data.periodOrders,
      ariaLabel: `${data.periodOrders} órdenes`,
      icon: ShoppingCart,
      locales,
      format: { maximumFractionDigits: 0 },
      trend: previous
        ? getPeriodTrend(data.periodOrders, previous.orders)
        : null
    },
    {
      title: "Ticket promedio",
      value: data.periodAverageTicket,
      ariaLabel: formatPrice(data.periodAverageTicket, data.currency),
      icon: CircleDollarSign,
      locales,
      format: currencyFormat,
      suffix: ` ${data.currency}`,
      trend: previous
        ? getPeriodTrend(data.periodAverageTicket, previous.averageTicket)
        : null
    }
  ] satisfies SalesDashboardKpiItem[]
}

export function SalesDashboard({ data }: { data: SalesDashboardData }) {
  const kpiItems = getKpiItems(data)
  const showCreditBreakdown =
    data.hasCreditHistory || data.periodCreditGenerated > 0
  const currentReceivable = data.receivables.find(
    summary => summary.currency === data.currency && summary.balanceMinor > 0
  )

  return (
    <div className="flex flex-col gap-8 pb-12 sm:gap-10 sm:pb-14">
      <section
        aria-label="Resumen de hoy"
        className="border-border/80 bg-muted/30 flex flex-col gap-3 rounded-lg
          border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between
          sm:px-5"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
          <span className="text-foreground font-semibold">Hoy</span>
          <span className="text-muted-foreground">
            Ventas:{" "}
            <span className="text-foreground font-medium tabular-nums">
              {formatPrice(data.todaySales, data.currency)}
            </span>
          </span>
          <span className="text-muted-foreground">
            Cobrado:{" "}
            <span className="text-foreground font-medium tabular-nums">
              {formatPrice(data.todayCollected, data.currency)}
            </span>
          </span>
          <span className="text-muted-foreground tabular-nums">
            {data.todayOrders} {data.todayOrders === 1 ? "orden" : "órdenes"}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-fit px-2 sm:px-3"
          asChild
        >
          <Link href="/dashboard/sales/closing">
            Ver cierre de hoy
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </section>

      <section className="flex flex-col gap-4">
        <div
          className="flex flex-col gap-3 sm:flex-row sm:items-end
            sm:justify-between sm:gap-4"
        >
          <div>
            <h2 className="text-base font-semibold">Resumen</h2>
            <p className="text-muted-foreground text-sm">
              {salesDashboardPeriodRangeLabels[data.period]}
            </p>
          </div>
          <SalesDashboardPeriodFilter
            inline
            label="Periodo"
            className="w-full sm:w-auto"
          />
        </div>
        <ItemGroup
          className="inset-ring-border grid grid-cols-2 overflow-hidden
            rounded-lg shadow-sm/5 inset-ring md:grid-cols-4"
        >
          {kpiItems.map((item, index) => (
            <Item
              key={item.title}
              className={cn(
                "min-w-0 flex-nowrap rounded-none border-0 px-4 py-4 sm:px-5",
                index < 2 && "border-border/80 border-b md:border-b-0",
                index % 2 === 0 && "border-border/80 border-r",
                index < kpiItems.length - 1 && "md:border-border/80 md:border-r"
              )}
            >
              <ItemContent className="min-w-0 gap-1">
                <ItemTitle
                  className="text-muted-foreground flex w-full items-center
                    text-sm font-medium"
                >
                  <span>{item.title}</span>
                  {item.helpText && <InfoHelper>{item.helpText}</InfoHelper>}
                </ItemTitle>
                <SalesKpiAmount
                  ariaLabel={item.ariaLabel}
                  className="text-foreground text-xl leading-none font-semibold
                    tabular-nums sm:text-2xl"
                  value={item.value}
                  locales={item.locales}
                  format={item.format}
                  suffix={item.suffix}
                />
                {item.trend && (
                  <p
                    className={cn(
                      `mt-1 inline-flex items-center gap-1 text-xs font-medium
                      tabular-nums`,
                      item.trend.tone
                    )}
                  >
                    <item.trend.icon
                      aria-hidden="true"
                      className="size-3 shrink-0"
                    />
                    <span className="truncate">{item.trend.label}</span>
                  </p>
                )}
              </ItemContent>
              <ItemMedia variant="icon">
                <item.icon className="size-4" />
              </ItemMedia>
            </Item>
          ))}
        </ItemGroup>
        {data.periodVoidedSales > 0 && (
          <div>
            <Link
              href="/dashboard/sales/transactions?status=VOID"
              className="text-warning-foreground hover:text-warning inline-flex
                items-center gap-1.5 text-sm font-medium transition-colors
                hover:underline"
            >
              <AlertTriangle aria-hidden="true" className="size-4 shrink-0" />
              <span className="tabular-nums">
                Anuladas: {data.periodVoidedSales}{" "}
                {data.periodVoidedSales === 1 ? "venta" : "ventas"} ·{" "}
                {formatPrice(data.periodVoidedAmount, data.currency)}
              </span>
              <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
            </Link>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-4 sm:gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold text-balance">
            {showCreditBreakdown
              ? "Ventas: pagado vs. crédito"
              : "Ventas del periodo"}
          </h2>
        </div>
        <SalesRevenueChart
          chart={data.chart}
          currency={data.currency}
          period={data.period}
          showCreditBreakdown={showCreditBreakdown}
        />
      </section>

      <section className="flex flex-col gap-4 sm:gap-5">
        <div>
          <h2 className="text-base font-semibold text-balance">
            Cobros por método
          </h2>
          <p className="text-muted-foreground text-sm">
            Dinero recibido, incluidos los abonos de cartera
          </p>
        </div>
        <SalesCollectionsChart
          breakdown={data.collectionBreakdown}
          currency={data.currency}
          saleCollections={
            data.periodCollected - data.periodReceivableCollection
          }
          receivableCollections={data.periodReceivableCollection}
        />
      </section>

      {currentReceivable && (
        <section
          className="border-border flex flex-col gap-4 border-y py-5 sm:flex-row
            sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <ItemMedia variant="icon">
              <WalletCards className="size-4" />
            </ItemMedia>
            <div>
              <h2 className="text-base font-semibold">Saldo por cobrar</h2>
              <p className="text-muted-foreground text-sm">
                {currentReceivable.customers}{" "}
                {currentReceivable.customers === 1 ? "cliente" : "clientes"} ·{" "}
                {currentReceivable.openSales}{" "}
                {currentReceivable.openSales === 1
                  ? "venta abierta"
                  : "ventas abiertas"}
              </p>
            </div>
          </div>
          <div
            className="flex items-center justify-between gap-4 sm:justify-end"
          >
            <p className="text-xl font-semibold tabular-nums">
              {formatPrice(
                currentReceivable.balanceMinor / 100,
                currentReceivable.currency
              )}
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/sales/receivables">
                Ver cartera
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      <section
        className="grid gap-y-8 lg:grid-cols-[minmax(0,60fr)_minmax(0,40fr)]
          lg:items-start lg:gap-x-10 lg:gap-y-0"
      >
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex min-h-9.5 items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-balance">
              Últimas ventas
            </h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/sales/transactions">
                Ver todas
                <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
          {data.recentSales.length === 0 ? (
            <div
              className="border-border flex flex-1 overflow-hidden rounded-lg
                border"
            >
              <Empty
                className="min-h-72 flex-1 rounded-none border-0 p-6 md:p-10"
              >
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ShoppingCart />
                  </EmptyMedia>
                  <EmptyTitle>Aún no hay ventas registradas</EmptyTitle>
                  <EmptyDescription>
                    Registra la primera venta para verla aquí.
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
            </div>
          ) : (
            <div className="border-border/80 w-full rounded-lg border pb-1">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-2 sm:px-4">Fecha</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Estado
                    </TableHead>
                    <TableHead className="hidden md:table-cell">
                      Canal de venta
                    </TableHead>
                    <TableHead className="hidden text-right sm:table-cell">
                      Unidades
                    </TableHead>
                    <TableHead className="px-2 text-right sm:px-4">
                      Total
                    </TableHead>
                    <TableHead className="px-2 sm:px-4">
                      <span className="sr-only">Detalle</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentSales.map(sale => (
                    <SalesRecentSaleRow
                      key={sale.id}
                      sale={sale}
                      currency={data.currency}
                      variant="dashboard"
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {data.bestSellers.length === 0 ? (
            <>
              <div className="flex min-h-9.5 items-center justify-between gap-4">
                <h2 className="text-base font-semibold text-balance">
                  Productos más vendidos
                </h2>
              </div>
              <div
                className="border-border flex flex-1 overflow-hidden rounded-lg
                  border"
              >
                <Empty
                  className="min-h-72 flex-1 rounded-none border-0 p-6 md:p-10"
                >
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Banknote />
                    </EmptyMedia>
                    <EmptyTitle>Aún no hay productos vendidos</EmptyTitle>
                    <EmptyDescription>
                      Cuando haya ventas, aquí verás el ranking de productos.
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
              </div>
            </>
          ) : (
            <SalesBestSellersPieChart
              bestSellers={data.bestSellers}
              currency={data.currency}
              periodTotalUnits={data.periodTotalUnits ?? 0}
              periodSales={data.periodSales}
            />
          )}
        </div>
      </section>
    </div>
  )
}
