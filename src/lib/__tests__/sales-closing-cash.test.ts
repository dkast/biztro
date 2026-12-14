import { describe, expect, it } from "vitest"

import {
  calculateCashDiscrepancy,
  calculateExpectedCash,
  getCashDiscrepancyStatus,
  getRecordedCashCollected
} from "@/lib/sales-closing-cash"

describe("sales-closing-cash", () => {
  it("sums only CASH rows across sale and receivable origins", () => {
    expect(
      getRecordedCashCollected([
        {
          method: "CASH",
          origin: "SALE",
          amount: 1250.5,
          amountMinor: 125050,
          payments: 5
        },
        {
          method: "CASH",
          origin: "RECEIVABLE",
          amount: 249.5,
          amountMinor: 24950,
          payments: 1
        },
        {
          method: "CARD",
          origin: "SALE",
          amount: 900,
          amountMinor: 90000,
          payments: 3
        }
      ])
    ).toBe(1500)
  })

  it("calculates expected cash with opening float and payouts", () => {
    expect(
      calculateExpectedCash({
        openingFloat: 500,
        recordedCashCollected: 1234.56,
        cashPayouts: 150.25
      })
    ).toBe(1584.31)
  })

  it("calculates over, short, and balanced discrepancies without floating-point noise", () => {
    expect(
      calculateCashDiscrepancy({ countedCash: 1584.31, expectedCash: 1584.31 })
    ).toBe(0)
    expect(
      calculateCashDiscrepancy({ countedCash: 1500.1, expectedCash: 1500.3 })
    ).toBe(-0.2)
    expect(
      calculateCashDiscrepancy({ countedCash: 1620, expectedCash: 1584.31 })
    ).toBe(35.69)

    expect(getCashDiscrepancyStatus(0)).toEqual({
      kind: "BALANCED",
      label: "Cuadrado"
    })
    expect(getCashDiscrepancyStatus(-25)).toEqual({
      kind: "SHORT",
      label: "Faltante"
    })
    expect(getCashDiscrepancyStatus(12.5)).toEqual({
      kind: "OVER",
      label: "Sobrante"
    })
  })
})
