import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { SalesTransactionCard } from "@/components/sales/sales-transaction-row"
import type { SalesTransaction } from "@/lib/types/sales"

vi.mock("@/lib/utils", async () => ({
  cn: (await import("cn")).cn
}))

describe("SalesTransactionCard", () => {
  it("shows transaction details and an accessible sale link on mobile", () => {
    const transaction: SalesTransaction = {
      id: "sale_1",
      createdAt: "2026-10-30T12:00:00.000Z",
      voidedAt: null,
      customerName: "Cliente",
      orderType: "DINE_IN",
      status: "COMPLETED",
      paymentStatus: "PARTIAL",
      paymentMethods: ["CASH"],
      voidedPaymentMethods: [],
      items: 2,
      total: 25,
      currency: "MXN"
    }

    const html = renderToStaticMarkup(
      <SalesTransactionCard transaction={transaction} />
    )
    expect(html).toContain('href="/dashboard/sales/order/sale_1"')
    expect(html).toContain("Cliente")
    expect(html).toContain("Efectivo")
    expect(html).toContain("2 artículos")
    expect(html).toContain("Ver detalle")
  })
})
