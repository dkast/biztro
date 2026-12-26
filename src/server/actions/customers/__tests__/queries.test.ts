import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  getCustomerReceivablesDetail,
  getReceivableCustomers
} from "../queries"

const mocks = vi.hoisted(() => ({
  findFirst: vi.fn(),
  findMany: vi.fn()
}))

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn()
}))
vi.mock("@/lib/prisma", () => ({
  default: { customer: mocks }
}))

describe("customer receivable summaries", () => {
  beforeEach(() => vi.resetAllMocks())

  it("keeps settled currencies and excludes void payments from paid totals", async () => {
    const sales = [
      {
        id: "settled",
        createdAt: new Date("2026-01-01"),
        currency: "MXN",
        total: 25,
        paymentAllocations: [
          { amountMinor: 2500, payment: { status: "ACTIVE" } },
          { amountMinor: 500, payment: { status: "VOID" } }
        ]
      },
      {
        id: "open",
        createdAt: new Date("2026-01-02"),
        currency: "USD",
        total: 10,
        paymentAllocations: [
          { amountMinor: 400, payment: { status: "ACTIVE" } }
        ]
      }
    ]
    const customer = {
      id: "customer",
      name: "Cliente",
      phone: null,
      email: null,
      notes: null,
      sales,
      payments: []
    }
    mocks.findFirst.mockResolvedValue(customer)
    mocks.findMany.mockResolvedValue([customer])

    const detail = await getCustomerReceivablesDetail("org", "customer")
    expect(detail?.summaries).toEqual([
      {
        currency: "MXN",
        totalMinor: 2500,
        paidMinor: 2500,
        balanceMinor: 0,
        openSales: 0
      },
      {
        currency: "USD",
        totalMinor: 1000,
        paidMinor: 400,
        balanceMinor: 600,
        openSales: 1
      }
    ])
    expect(detail?.openSales.map(sale => sale.id)).toEqual(["open"])
    expect(mocks.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "customer", organizationId: "org" }
      })
    )
    expect((await getReceivableCustomers("org"))[0]?.summaries).toEqual([
      { currency: "USD", balanceMinor: 600, openSales: 1 }
    ])
  })
})
