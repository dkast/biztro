import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { SalesRecentSaleRow } from "@/components/sales/sales-recent-sale-row"
import type { SalesRecentSale } from "@/lib/types/sales"

vi.mock("@/lib/utils", async () => ({
  cn: (await import("cn")).cn
}))

const baseSale: SalesRecentSale = {
  id: "sale_1",
  createdAt: "2026-10-30T12:00:00.000Z",
  orderType: "DINE_IN",
  status: "COMPLETED",
  paymentStatus: "PENDING",
  items: 2,
  total: 120
}

describe("SalesRecentSaleRow", () => {
  it("renders a native anchor link to the sale detail route without role=link on tr", () => {
    const html = renderToStaticMarkup(
      <table>
        <tbody>
          <SalesRecentSaleRow
            sale={baseSale}
            currency="MXN"
            variant="dashboard"
          />
        </tbody>
      </table>
    )

    expect(html).toContain('href="/dashboard/sales/order/sale_1"')
    expect(html).not.toContain('role="link"')
  })

  it("renders mobile metadata (status, channel, and item count) below sm on the dashboard", () => {
    const html = renderToStaticMarkup(
      <table>
        <tbody>
          <SalesRecentSaleRow
            sale={baseSale}
            currency="MXN"
            variant="dashboard"
          />
        </tbody>
      </table>
    )

    expect(html).toContain("sm:hidden")
    expect(html).toContain("Para aquí")
    expect(html).toContain("2 u.")
  })

  it("shows Anulada instead of Pendiente for voided sales on the dashboard", () => {
    const html = renderToStaticMarkup(
      <table>
        <tbody>
          <SalesRecentSaleRow
            sale={{ ...baseSale, status: "VOID", paymentStatus: "PENDING" }}
            currency="MXN"
            variant="dashboard"
          />
        </tbody>
      </table>
    )

    expect(html).toContain("Anulada")
    expect(html).not.toContain("Pendiente")
    expect(html).toContain("line-through")
  })

  it("shows payment status for completed sales on the dashboard", () => {
    const html = renderToStaticMarkup(
      <table>
        <tbody>
          <SalesRecentSaleRow
            sale={baseSale}
            currency="MXN"
            variant="dashboard"
          />
        </tbody>
      </table>
    )

    expect(html).toContain("Pendiente")
    expect(html).not.toContain("Anulada")
  })
})
