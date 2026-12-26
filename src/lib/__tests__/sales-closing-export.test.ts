import { describe, expect, it } from "vitest"

import {
  buildClosingCsvRows,
  buildClosingTextSummary
} from "@/lib/sales-closing-export"
import type { SalesClosingData } from "@/lib/types/sales"

const sampleData: SalesClosingData = {
  selectedDateValue: "2026-12-10",
  previousDateValue: "2026-12-09",
  currency: "MXN",
  todayRevenue: 2400,
  todayOrders: 12,
  todayAverageTicket: 200,
  todaySales: 2400,
  todayCollected: 2150,
  todayPaidAtSale: 1900,
  todayCreditGenerated: 500,
  todayReceivableCollection: 250,
  recordedCashCollected: 1150,
  cashClosing: {
    id: "close_1",
    closingDate: "2026-12-10",
    currency: "MXN",
    openingFloat: 500,
    recordedCashCollected: 1150,
    cashPayouts: 150,
    expectedCash: 1500,
    countedCash: 1480,
    discrepancy: -20,
    notes: "Faltaron $20 en cambio",
    status: "CLOSED",
    closedAt: "2026-12-11T04:15:00.000Z",
    closedByUserId: "user_1",
    closedByName: "Ana López"
  },
  collectionBreakdown: [
    {
      method: "CASH",
      origin: "SALE",
      amount: 900,
      amountMinor: 90000,
      payments: 6
    },
    {
      method: "CASH",
      origin: "RECEIVABLE",
      amount: 250,
      amountMinor: 25000,
      payments: 1
    },
    {
      method: "CARD",
      origin: "SALE",
      amount: 1000,
      amountMinor: 100000,
      payments: 5
    }
  ],
  collectionChart: [],
  hasCreditHistory: true,
  voidedSales: 2,
  voidedAmount: 180,
  voidedByReason: [
    { reason: "DUPLICATE_SALE", sales: 1, amount: 100 },
    { reason: null, sales: 1, amount: 80 }
  ],
  topProduct: null,
  previous: {
    revenue: 0,
    orders: 0,
    averageTicket: 0,
    sales: 0,
    collected: 0,
    paidAtSale: 0,
    creditGenerated: 0,
    receivableCollection: 0
  },
  bestSellers: [],
  revenueByOrderType: [{ orderType: "DINE_IN", revenue: 2400, orders: 12 }],
  hourly: [],
  recentSales: []
}

describe("sales-closing-export", () => {
  it("builds a WhatsApp-ready text summary with cash register, collections, and voids", () => {
    const summary = buildClosingTextSummary(sampleData, "Taquería El Sol")

    expect(summary).toContain("Cierre diario - Taquería El Sol")
    expect(summary).toContain("Estado: Cerrado (22:15) por Ana López")
    expect(summary).toContain("Fondo inicial: $500 MXN")
    expect(summary).toContain("Esperado en caja: $1,500 MXN")
    expect(summary).toContain("Diferencia: -$20 MXN (Faltante)")
    expect(summary).toContain("Efectivo (Cobro de venta)")
    expect(summary).toContain("Efectivo (Abono de cartera)")
    expect(summary).toContain("Venta duplicada: 1 ($100 MXN)")
    expect(summary).toContain("Sin motivo: 1 ($80 MXN)")
    expect(summary).not.toContain("—")
  })

  it("includes cash_register and voided_by_reason rows in CSV output", () => {
    const rows = buildClosingCsvRows(sampleData)

    expect(rows.some(row => row.section === "cash_register")).toBe(true)
    expect(
      rows.find(
        row =>
          row.section === "cash_register" && row.label === "Diferencia de caja"
      )
    ).toMatchObject({
      detail: "Faltante",
      amount: -20
    })

    const voidRows = rows.filter(row => row.section === "voided_by_reason")
    expect(voidRows).toHaveLength(2)
    expect(voidRows[0]).toMatchObject({
      label: "Venta duplicada",
      orders: 1,
      amount: 100
    })
    expect(voidRows[1]).toMatchObject({
      label: "Sin motivo",
      orders: 1,
      amount: 80
    })
  })
})
