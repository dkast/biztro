import { formatPrice } from "@/lib/currency"
import { getCashDiscrepancyStatus } from "@/lib/sales-closing-cash"
import { formatSalesClosingDateLongLabel } from "@/lib/sales-closing-date"
import { salesReportingTimeZone } from "@/lib/sales-reporting-date"
import { paymentMethodLabels } from "@/lib/types/payments"
import {
  normalizeVoidReason,
  salesOrderTypeLabels,
  saleStatusLabels,
  type SalesClosingData
} from "@/lib/types/sales"

export type ClosingCsvRow = {
  section: string
  label: string
  detail: string
  orderType: string
  quantity: number | ""
  orders: number | ""
  revenue: number | ""
  currency: string
  hour: string
  previousOrders: number | ""
  previousRevenue: number | ""
  createdAt: string
  status?: string
  method?: string
  origin?: string
  amount?: number | ""
}

export const closingCsvFields: (keyof ClosingCsvRow)[] = [
  "section",
  "label",
  "detail",
  "orderType",
  "quantity",
  "orders",
  "revenue",
  "currency",
  "hour",
  "previousOrders",
  "previousRevenue",
  "createdAt",
  "status",
  "method",
  "origin",
  "amount"
]

const closedTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: salesReportingTimeZone
})

function getPaymentMethodLabel(method: string) {
  return method === "LEGACY"
    ? "Pago histórico"
    : paymentMethodLabels[method as keyof typeof paymentMethodLabels]
}

function getVoidReasonLabel(reason: string | null) {
  return normalizeVoidReason(reason) ?? "Sin motivo"
}

export function buildClosingCsvRows(data: SalesClosingData): ClosingCsvRow[] {
  const cashClosingRows: ClosingCsvRow[] = data.cashClosing
    ? [
        {
          section: "cash_register",
          label: "Estado de cierre",
          detail:
            data.cashClosing.status === "CLOSED"
              ? `Cerrado por ${data.cashClosing.closedByName ?? "Usuario"}`
              : "Abierto",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: "",
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: data.cashClosing.closedAt ?? "",
          status: data.cashClosing.status
        },
        {
          section: "cash_register",
          label: "Fondo inicial",
          detail: "",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.cashClosing.openingFloat,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          amount: data.cashClosing.openingFloat
        },
        {
          section: "cash_register",
          label: "Efectivo cobrado",
          detail: "",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.cashClosing.recordedCashCollected,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          amount: data.cashClosing.recordedCashCollected
        },
        {
          section: "cash_register",
          label: "Retiros de efectivo",
          detail: "",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.cashClosing.cashPayouts,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          amount: data.cashClosing.cashPayouts
        },
        {
          section: "cash_register",
          label: "Efectivo esperado",
          detail: "",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.cashClosing.expectedCash,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          amount: data.cashClosing.expectedCash
        },
        {
          section: "cash_register",
          label: "Efectivo contado",
          detail: "",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.cashClosing.countedCash,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          amount: data.cashClosing.countedCash
        },
        {
          section: "cash_register",
          label: "Diferencia de caja",
          detail: getCashDiscrepancyStatus(data.cashClosing.discrepancy).label,
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.cashClosing.discrepancy,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          amount: data.cashClosing.discrepancy
        },
        ...(data.cashClosing.notes
          ? [
              {
                section: "cash_register",
                label: "Notas de conciliación",
                detail: data.cashClosing.notes,
                orderType: "",
                quantity: "" as const,
                orders: "" as const,
                revenue: "" as const,
                currency: data.currency,
                hour: "",
                previousOrders: "" as const,
                previousRevenue: "" as const,
                createdAt: ""
              }
            ]
          : [])
      ]
    : [
        {
          section: "cash_register",
          label: "Efectivo cobrado",
          detail: "Sin cierre confirmado",
          orderType: "",
          quantity: "",
          orders: "",
          revenue: data.recordedCashCollected,
          currency: data.currency,
          hour: "",
          previousOrders: "",
          previousRevenue: "",
          createdAt: "",
          status: "OPEN",
          amount: data.recordedCashCollected
        }
      ]

  const rows: ClosingCsvRow[] = [
    ...cashClosingRows,
    {
      section: "summary",
      label: "Ventas del día",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.todayRevenue,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Cobrado del día",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.todayCollected,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Pagado al vender",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.todayPaidAtSale,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Crédito generado",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.todayCreditGenerated,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Abonos de cartera",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.todayReceivableCollection,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Ventas completadas",
      detail: "",
      orderType: "",
      quantity: "",
      orders: data.todayOrders,
      revenue: "",
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Ticket promedio",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.todayAverageTicket,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Ventas anuladas",
      detail: "",
      orderType: "",
      quantity: "",
      orders: data.voidedSales,
      revenue: "",
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    {
      section: "summary",
      label: "Monto anulado",
      detail: "",
      orderType: "",
      quantity: "",
      orders: "",
      revenue: data.voidedAmount,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    },
    ...data.voidedByReason.map<ClosingCsvRow>(row => ({
      section: "voided_by_reason",
      label: getVoidReasonLabel(row.reason),
      detail: "",
      orderType: "",
      quantity: "",
      orders: row.sales,
      revenue: row.amount,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: "",
      amount: row.amount
    })),
    ...data.collectionBreakdown.map<ClosingCsvRow>(item => ({
      section: "collections",
      label: getPaymentMethodLabel(item.method),
      detail:
        item.origin === "RECEIVABLE" ? "Abono de cartera" : "Cobro de venta",
      orderType: "",
      quantity: "",
      orders: item.payments,
      revenue: item.amount,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: "",
      method: item.method,
      origin: item.origin,
      amount: item.amount
    })),
    ...data.revenueByOrderType.map<ClosingCsvRow>(item => ({
      section: "order_type",
      label: salesOrderTypeLabels[item.orderType],
      detail: "",
      orderType: item.orderType,
      quantity: "",
      orders: item.orders,
      revenue: item.revenue,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: ""
    })),
    ...data.hourly.map<ClosingCsvRow>(bucket => ({
      section: "hourly",
      label: bucket.label,
      detail: "",
      orderType: "",
      quantity: "",
      orders: bucket.todayOrders,
      revenue: bucket.todayRevenue,
      currency: data.currency,
      hour: String(bucket.hour),
      previousOrders: bucket.previousOrders,
      previousRevenue: bucket.previousRevenue,
      createdAt: ""
    })),
    ...data.recentSales.map<ClosingCsvRow>(sale => ({
      section: "recent_sales",
      label: salesOrderTypeLabels[sale.orderType],
      detail: "",
      orderType: sale.orderType,
      quantity: sale.items,
      orders: "",
      revenue: sale.total,
      currency: data.currency,
      hour: "",
      previousOrders: "",
      previousRevenue: "",
      createdAt: sale.createdAt,
      status: saleStatusLabels[sale.status]
    }))
  ]

  return rows
}

export function buildClosingTextSummary(
  data: SalesClosingData,
  organizationName?: string
) {
  const dateLabel =
    formatSalesClosingDateLongLabel(data.selectedDateValue) ||
    data.selectedDateValue
  const isClosed = data.cashClosing?.status === "CLOSED"
  const closedAtTime =
    isClosed && data.cashClosing?.closedAt
      ? closedTimeFormatter.format(new Date(data.cashClosing.closedAt))
      : null
  const statusLine = isClosed
    ? `Estado: Cerrado${closedAtTime ? ` (${closedAtTime})` : ""}${data.cashClosing?.closedByName ? ` por ${data.cashClosing.closedByName}` : ""}`
    : "Estado: Borrador (abierto)"

  const lines: string[] = [
    organizationName ? `Cierre diario - ${organizationName}` : "Cierre diario",
    `Fecha: ${dateLabel}`,
    statusLine,
    ""
  ]

  lines.push("Corte de caja")
  if (data.cashClosing) {
    const discrepancyStatus = getCashDiscrepancyStatus(
      data.cashClosing.discrepancy
    )
    const discrepancySign = data.cashClosing.discrepancy > 0 ? "+" : ""
    lines.push(
      `- Fondo inicial: ${formatPrice(data.cashClosing.openingFloat, data.currency)}`,
      `- Efectivo cobrado: ${formatPrice(data.cashClosing.recordedCashCollected, data.currency)}`,
      `- Retiros: ${formatPrice(data.cashClosing.cashPayouts, data.currency)}`,
      `- Esperado en caja: ${formatPrice(data.cashClosing.expectedCash, data.currency)}`,
      `- Contado: ${formatPrice(data.cashClosing.countedCash, data.currency)}`,
      `- Diferencia: ${discrepancySign}${formatPrice(data.cashClosing.discrepancy, data.currency)} (${discrepancyStatus.label})`
    )
    if (data.cashClosing.notes) {
      lines.push(`- Notas: ${data.cashClosing.notes}`)
    }
  } else {
    lines.push(
      `- Efectivo cobrado: ${formatPrice(data.recordedCashCollected, data.currency)}`,
      "- Conteo físico pendiente de confirmar"
    )
  }

  lines.push(
    "",
    "Resumen financiero",
    `- Ventas del día: ${formatPrice(data.todaySales, data.currency)} (${data.todayOrders} ${data.todayOrders === 1 ? "venta" : "ventas"})`,
    `- Cobrado hoy: ${formatPrice(data.todayCollected, data.currency)}`
  )

  if (data.todayCreditGenerated > 0) {
    lines.push(
      `- Crédito generado: ${formatPrice(data.todayCreditGenerated, data.currency)}`
    )
  }
  if (data.todayReceivableCollection > 0) {
    lines.push(
      `- Abonos de cartera: ${formatPrice(data.todayReceivableCollection, data.currency)}`
    )
  }

  lines.push("", "Cobros por método y origen")
  if (data.collectionBreakdown.length === 0) {
    lines.push("- Sin cobros registrados")
  } else {
    for (const row of data.collectionBreakdown) {
      const originLabel =
        row.origin === "RECEIVABLE" ? "Abono de cartera" : "Cobro de venta"
      lines.push(
        `- ${getPaymentMethodLabel(row.method)} (${originLabel}): ${formatPrice(row.amount, data.currency)} (${row.payments})`
      )
    }
  }

  if (data.voidedSales > 0) {
    lines.push(
      "",
      `Cancelaciones: ${data.voidedSales} ${data.voidedSales === 1 ? "venta" : "ventas"} (${formatPrice(data.voidedAmount, data.currency)})`
    )
    for (const row of data.voidedByReason) {
      lines.push(
        `- ${getVoidReasonLabel(row.reason)}: ${row.sales} (${formatPrice(row.amount, data.currency)})`
      )
    }
  }

  return lines.join("\n")
}
