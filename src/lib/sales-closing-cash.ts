import type { SalesCollectionBreakdown } from "@/lib/types/sales"

export function roundClosingCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function getRecordedCashCollected(
  collectionBreakdown: SalesCollectionBreakdown[]
) {
  const total = collectionBreakdown.reduce(
    (sum, row) => (row.method === "CASH" ? sum + row.amount : sum),
    0
  )

  return roundClosingCurrency(total)
}

export function calculateExpectedCash({
  openingFloat,
  recordedCashCollected,
  cashPayouts
}: {
  openingFloat: number
  recordedCashCollected: number
  cashPayouts: number
}) {
  return roundClosingCurrency(
    openingFloat + recordedCashCollected - cashPayouts
  )
}

export function calculateCashDiscrepancy({
  countedCash,
  expectedCash
}: {
  countedCash: number
  expectedCash: number
}) {
  const discrepancy = roundClosingCurrency(countedCash - expectedCash)
  return Math.abs(discrepancy) < 0.005 ? 0 : discrepancy
}

export type CashDiscrepancyStatus =
  | { kind: "BALANCED"; label: "Cuadrado" }
  | { kind: "SHORT"; label: "Faltante" }
  | { kind: "OVER"; label: "Sobrante" }

export function getCashDiscrepancyStatus(
  discrepancy: number
): CashDiscrepancyStatus {
  if (Math.abs(discrepancy) < 0.005) {
    return { kind: "BALANCED", label: "Cuadrado" }
  }

  if (discrepancy < 0) {
    return { kind: "SHORT", label: "Faltante" }
  }

  return { kind: "OVER", label: "Sobrante" }
}
