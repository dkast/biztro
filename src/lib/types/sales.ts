import { z } from "zod/v4"

import type { Currency } from "@/lib/currency"
import type { SalesDashboardPeriod } from "@/lib/sales-dashboard-period"
import {
  orderContextSchema,
  orderNotesMaxLength,
  orderRequestIdSchema
} from "@/lib/types/order-context"
import {
  paymentAmountSchema,
  paymentMethodSchema,
  paymentMethodValues,
  type PaymentInput,
  type PaymentMethod,
  type PaymentOrigin,
  type PaymentStatus,
  type SalePaymentHistoryItem
} from "@/lib/types/payments"

export const salesOrderTypeValues = ["DINE_IN", "TAKEOUT", "DELIVERY"] as const

export const salesOrderTypeSchema = z.enum(salesOrderTypeValues)

export type SalesOrderType = z.infer<typeof salesOrderTypeSchema>

export const saleStatusValues = ["COMPLETED", "VOID"] as const

export const saleStatusSchema = z.enum(saleStatusValues)

export type SaleStatus = z.infer<typeof saleStatusSchema>

export const saleStatusLabels = {
  COMPLETED: "Completada",
  VOID: "Anulada"
} as const satisfies Record<SaleStatus, string>

export const voidReasonValues = [
  "WRONG_ITEMS",
  "DUPLICATE_SALE",
  "CUSTOMER_CANCELLED",
  "TEST_SALE",
  "OTHER"
] as const

export const voidReasonSchema = z.enum(voidReasonValues)

export type VoidReason = z.infer<typeof voidReasonSchema>

export const voidReasonLabels = {
  WRONG_ITEMS: "Productos incorrectos",
  DUPLICATE_SALE: "Venta duplicada",
  CUSTOMER_CANCELLED: "Cliente canceló",
  TEST_SALE: "Venta de prueba",
  OTHER: "Otro"
} as const satisfies Record<VoidReason, string>

export function normalizeVoidReason(reason: string | null): string | null {
  const trimmed = reason?.trim()
  if (!trimmed) return null
  return Object.hasOwn(voidReasonLabels, trimmed)
    ? voidReasonLabels[trimmed as VoidReason]
    : trimmed
}

export const salesOrderTypeLabels = {
  DINE_IN: "Para aquí",
  TAKEOUT: "Para llevar",
  DELIVERY: "Entrega"
} as const satisfies Record<SalesOrderType, string>

export const salesOrderTypeBadgeVariants = {
  DINE_IN: "blue",
  TAKEOUT: "indigo",
  DELIVERY: "yellow"
} as const satisfies Record<SalesOrderType, "blue" | "indigo" | "yellow">

export const salesOrderTypeOptions = salesOrderTypeValues.map(value => ({
  value,
  label: salesOrderTypeLabels[value]
}))

export const saleCartItemSchema = z.object({
  menuItemId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1),
  notes: z
    .string()
    .trim()
    .max(orderNotesMaxLength, "Usa máximo 300 caracteres")
    .optional()
})

export const completeSaleSchema = orderContextSchema.extend({
  requestId: orderRequestIdSchema.optional(),
  orderType: salesOrderTypeSchema.default("DINE_IN"),
  items: z.array(saleCartItemSchema).min(1, "Agrega al menos un producto"),
  customerId: z.string().min(1).optional(),
  payments: z.array(
    z.object({
      method: paymentMethodSchema,
      amount: paymentAmountSchema,
      reference: z.string().trim().max(120).optional(),
      notes: z.string().trim().max(500).optional()
    })
  ),
  acceptsCredit: z.boolean().default(false)
})

export const voidSaleSchema = z
  .object({
    saleId: z.string().min(1),
    reason: voidReasonSchema,
    reasonDetail: z.string().trim().max(500).optional()
  })
  .superRefine(({ reason, reasonDetail }, ctx) => {
    if (reason === "OTHER" && !reasonDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["reasonDetail"],
        message: "Describe el motivo de la anulación"
      })
    }
  })

export type SaleCartItemInput = z.infer<typeof saleCartItemSchema>
export type CompleteSaleInput = z.infer<typeof completeSaleSchema>
export type VoidSaleInput = z.infer<typeof voidSaleSchema>

export type SalesCatalogVariant = {
  id: string
  name: string
  description: string | null
  price: number
}

export type SalesCatalogProduct = {
  id: string
  name: string
  description: string | null
  image: string | null
  categoryId: string | null
  categoryName: string | null
  currency: Currency
  price: number
  priceLabel: string
  variantCount: number
  variants: SalesCatalogVariant[]
}

export type SalesCatalogCategory = {
  id: string
  name: string
  itemCount: number
}

export type SalesCatalogData = {
  categories: SalesCatalogCategory[]
  products: SalesCatalogProduct[]
  uncategorizedCount: number
}

export type SalesBestSeller = {
  productName: string
  quantity: number
  revenue: number
}

export type SalesRecentSale = {
  id: string
  createdAt: string
  orderType: SalesOrderType
  status: SaleStatus
  paymentStatus: PaymentStatus
  items: number
  total: number
}

export const salesTransactionPaymentMethodSchema = z.enum([
  ...paymentMethodValues,
  "LEGACY"
])

export type SalesTransactionPaymentMethod = z.infer<
  typeof salesTransactionPaymentMethodSchema
>

export type SalesTransaction = {
  id: string
  createdAt: string
  voidedAt: string | null
  customerName: string | null
  orderType: SalesOrderType
  status: SaleStatus
  paymentStatus: PaymentStatus
  paymentMethods: SalesTransactionPaymentMethod[]
  voidedPaymentMethods: SalesTransactionPaymentMethod[]
  items: number
  total: number
  currency: Currency
}

export type SalesTransactionsPage = {
  transactions: SalesTransaction[]
  totalCount: number
  page: number
  pageSize: number
}

export type SalesRevenueByOrderType = {
  orderType: SalesOrderType
  revenue: number
  orders: number
}

export type SalesChartBucket = {
  label: string
  revenue: number
  orders: number
  sales: number
  collected: number
  paidAtSale: number
  creditGenerated: number
  receivableCollection: number
}

export type SalesCollectionBreakdown = {
  method: PaymentMethod | "LEGACY"
  origin: PaymentOrigin
  amount: number
  amountMinor: number
  payments: number
}

export type SalesCollectionChartBucket = {
  label: string
} & Record<PaymentMethod | "LEGACY", number>

export type SalesFinancialMetrics = {
  sales: number
  collected: number
  paidAtSale: number
  creditGenerated: number
  receivableCollection: number
}

export type SalesDashboardPreviousPeriod = {
  sales: number
  collected: number
  orders: number
  averageTicket: number
}

export type SalesDashboardData = {
  currency: Currency
  period: SalesDashboardPeriod
  todayRevenue: number
  todayOrders: number
  periodRevenue: number
  periodOrders: number
  periodAverageTicket: number
  periodTotalUnits: number
  todaySales: number
  todayCollected: number
  todayPaidAtSale: number
  todayCreditGenerated: number
  todayReceivableCollection: number
  periodSales: number
  periodCollected: number
  periodPaidAtSale: number
  periodCreditGenerated: number
  periodReceivableCollection: number
  periodVoidedSales: number
  periodVoidedAmount: number
  previousPeriod: SalesDashboardPreviousPeriod
  collectionBreakdown: SalesCollectionBreakdown[]
  collectionChart: SalesCollectionChartBucket[]
  hasCreditHistory: boolean
  chart: SalesChartBucket[]
  bestSellers: SalesBestSeller[]
  recentSales: SalesRecentSale[]
  receivables: Array<{
    currency: Currency
    balanceMinor: number
    openSales: number
    customers: number
  }>
}

export type SalesClosingHourlyBucket = {
  hour: number
  label: string
  todayOrders: number
  todayRevenue: number
  todaySales: number
  todayCollected: number
  todayPaidAtSale: number
  todayCreditGenerated: number
  todayReceivableCollection: number
  previousOrders: number
  previousRevenue: number
  previousSales: number
  previousCollected: number
  previousPaidAtSale: number
  previousCreditGenerated: number
  previousReceivableCollection: number
}

export type SalesClosingComparison = {
  revenue: number
  orders: number
  averageTicket: number
  sales: number
  collected: number
  paidAtSale: number
  creditGenerated: number
  receivableCollection: number
}

export type SalesVoidedReasonBreakdown = {
  reason: string | null
  sales: number
  amount: number
}

export const dailySalesClosingStatusValues = ["OPEN", "CLOSED"] as const

export const dailySalesClosingStatusSchema = z.enum(
  dailySalesClosingStatusValues
)

export type DailySalesClosingStatus = z.infer<
  typeof dailySalesClosingStatusSchema
>

export const closingDateValueSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha de cierre inválida")

const closingCashAmountSchema = z
  .number()
  .finite("Ingresa un monto válido")
  .min(0, "El monto no puede ser negativo")
  .max(10_000_000, "El monto excede el límite permitido")

export const saveDailySalesClosingSchema = z.object({
  closingDate: closingDateValueSchema,
  openingFloat: closingCashAmountSchema,
  cashPayouts: closingCashAmountSchema,
  countedCash: closingCashAmountSchema,
  notes: z.string().trim().max(500, "Usa máximo 500 caracteres").optional()
})

export const reopenDailySalesClosingSchema = z.object({
  closingDate: closingDateValueSchema
})

export type SaveDailySalesClosingInput = z.infer<
  typeof saveDailySalesClosingSchema
>

export type ReopenDailySalesClosingInput = z.infer<
  typeof reopenDailySalesClosingSchema
>

export type SalesClosingCashRecord = {
  id: string
  closingDate: string
  currency: Currency
  openingFloat: number
  recordedCashCollected: number
  cashPayouts: number
  expectedCash: number
  countedCash: number
  discrepancy: number
  notes: string | null
  status: DailySalesClosingStatus
  closedAt: string | null
  closedByUserId: string | null
  closedByName: string | null
}

export type SalesClosingData = {
  selectedDateValue: string
  previousDateValue: string
  currency: Currency
  todayRevenue: number
  todayOrders: number
  todayAverageTicket: number
  todaySales: number
  todayCollected: number
  todayPaidAtSale: number
  todayCreditGenerated: number
  todayReceivableCollection: number
  recordedCashCollected: number
  cashClosing: SalesClosingCashRecord | null
  collectionBreakdown: SalesCollectionBreakdown[]
  collectionChart: SalesCollectionChartBucket[]
  hasCreditHistory: boolean
  voidedSales: number
  voidedAmount: number
  voidedByReason: SalesVoidedReasonBreakdown[]
  topProduct: SalesBestSeller | null
  previous: SalesClosingComparison
  bestSellers: SalesBestSeller[]
  revenueByOrderType: SalesRevenueByOrderType[]
  hourly: SalesClosingHourlyBucket[]
  recentSales: SalesRecentSale[]
}

export type SalesActor = {
  id: string
  name: string
}

export type SaleDetail = {
  id: string
  status: SaleStatus
  orderType: SalesOrderType
  currency: Currency
  total: number
  paidMinor: number
  balanceMinor: number
  paymentStatus: PaymentStatus
  customer: SalesActor | null
  createdAt: string
  completedAt: string | null
  completedBy: SalesActor | null
  voidedAt: string | null
  voidedBy: SalesActor | null
  voidReason: string | null
  cancellationPending: boolean
  cancellationReason: string | null
  items: Array<{
    id: string
    productName: string
    variantName: string | null
    unitPrice: number
    quantity: number
    lineTotal: number
  }>
  payments: SalePaymentHistoryItem[]
}

export type CheckoutPaymentInput = PaymentInput
