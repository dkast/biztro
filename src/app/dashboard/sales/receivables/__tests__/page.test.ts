import { beforeEach, describe, expect, it, vi } from "vitest"

import CustomerReceivablesPage from "../[customerId]/page"
import ReceivablesPage from "../page"

const mocks = vi.hoisted(() => ({
  getCurrentOrganization: vi.fn(),
  getPaymentFeatureState: vi.fn(),
  getReceivableCustomers: vi.fn(),
  getCustomerReceivablesDetail: vi.fn()
}))

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND")
  }
}))
vi.mock("@/lib/utils", () => ({
  cn: (...values: string[]) => values.join(" ")
}))
vi.mock("@/server/actions/user/queries", () => ({
  getCurrentOrganization: mocks.getCurrentOrganization
}))
vi.mock("@/server/actions/payments/queries", () => ({
  getPaymentFeatureState: mocks.getPaymentFeatureState
}))
vi.mock("@/server/actions/customers/queries", () => ({
  getReceivableCustomers: mocks.getReceivableCustomers,
  getCustomerReceivablesDetail: mocks.getCustomerReceivablesDetail
}))
vi.mock("@/components/receivables/receivables-list", () => ({
  ReceivablesList: () => null
}))
vi.mock("@/components/receivables/customer-receivables-detail", () => ({
  CustomerReceivablesDetailView: () => null
}))

describe("receivables access", () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.getCurrentOrganization.mockResolvedValue({ id: "org" })
    mocks.getReceivableCustomers.mockResolvedValue([])
    mocks.getCustomerReceivablesDetail.mockResolvedValue({
      customer: { name: "Cliente" }
    })
  })

  it.each([
    [true, false],
    [false, true],
    [true, true]
  ])(
    "allows creditEnabled=%s and hasCreditHistory=%s",
    async (creditEnabled, hasCreditHistory) => {
      mocks.getPaymentFeatureState.mockResolvedValue({
        creditEnabled,
        hasCreditHistory,
        acceptedMethods: []
      })

      await expect(ReceivablesPage()).resolves.toBeTruthy()
      await expect(
        CustomerReceivablesPage({
          params: Promise.resolve({ customerId: "c1" })
        })
      ).resolves.toBeTruthy()
    }
  )

  it.each([null, { creditEnabled: false, hasCreditHistory: false }])(
    "rejects access when credit and history are unavailable",
    async state => {
      mocks.getPaymentFeatureState.mockResolvedValue(state)

      await expect(ReceivablesPage()).rejects.toThrow("NOT_FOUND")
      await expect(
        CustomerReceivablesPage({
          params: Promise.resolve({ customerId: "c1" })
        })
      ).rejects.toThrow("NOT_FOUND")
    }
  )

  it("still rejects a missing customer", async () => {
    mocks.getPaymentFeatureState.mockResolvedValue({
      creditEnabled: true,
      hasCreditHistory: false
    })
    mocks.getCustomerReceivablesDetail.mockResolvedValue(null)
    await expect(
      CustomerReceivablesPage({ params: Promise.resolve({ customerId: "c1" }) })
    ).rejects.toThrow("NOT_FOUND")
  })
})
