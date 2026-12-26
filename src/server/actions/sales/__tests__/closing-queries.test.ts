import { performance } from "node:perf_hooks"
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from "vitest"

import {
  getSalesClosingData,
  getSalesDashboardData
} from "@/server/actions/sales/queries"
import prisma from "@/lib/prisma"
import { resolveSalesClosingDateValue } from "@/lib/sales-closing-date"
import { parseSalesTransactionsSearchParams } from "@/lib/sales-transactions"

const measurements = vi.hoisted(() => {
  vi.stubEnv("TZ", "UTC")
  return {
    statements: [] as Array<{ query: string; duration: number }>,
    operations: [] as Array<{
      name: string
      resultRows: number
      durationMs: number
    }>
  }
})

vi.mock("@/lib/prisma", async () => {
  const { PrismaClient } = await import("@/generated/prisma-client/client")
  const { PrismaLibSql } = await import("@prisma/adapter-libsql")
  const client = new PrismaClient({
    adapter: new PrismaLibSql({ url: "file::memory:" }),
    log: [{ emit: "event", level: "query" }]
  })
  client.$on("query", event => {
    measurements.statements.push({
      query: event.query,
      duration: event.duration
    })
  })
  return {
    default: client.$extends({
      query: {
        async $allOperations({ model, operation, args, query }) {
          const startedAt = performance.now()
          const result = await query(args)
          measurements.operations.push({
            name: model ? `${model}.${operation}` : operation,
            resultRows: Array.isArray(result)
              ? result.length
              : result === null
                ? 0
                : 1,
            durationMs: Math.round(performance.now() - startedAt)
          })
          return result
        }
      }
    })
  }
})

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn()
}))

vi.mock("@/lib/utils", () => ({
  getCacheBustedImageUrl: (url: string) => url
}))

beforeAll(async () => {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE Sale (
      id TEXT PRIMARY KEY, organizationId TEXT, customerId TEXT,
      status TEXT, orderType TEXT, currency TEXT, total REAL, createdAt DATETIME,
      voidedAt DATETIME, voidReason TEXT
    )
  `)
  await prisma.$executeRawUnsafe(`
    CREATE TABLE "Order" (
      id TEXT PRIMARY KEY, organizationId TEXT, saleId TEXT UNIQUE,
      cancelReason TEXT
    )
  `)
  await prisma.$executeRawUnsafe(`
    CREATE TABLE Payment (
      id TEXT PRIMARY KEY, organizationId TEXT, status TEXT, origin TEXT,
      currency TEXT, amountMinor INTEGER, method TEXT, createdAt DATETIME
    )
  `)
  await prisma.$executeRawUnsafe(`
    CREATE TABLE PaymentAllocation (
      id TEXT PRIMARY KEY, saleId TEXT, paymentId TEXT, amountMinor INTEGER
    )
  `)
  await prisma.$executeRawUnsafe(`
    CREATE TABLE SaleItem (
      id TEXT PRIMARY KEY, saleId TEXT, productName TEXT,
      quantity INTEGER, lineTotal REAL
    )
  `)
  await prisma.$executeRawUnsafe(`
    CREATE TABLE Location (
      id TEXT PRIMARY KEY, organizationId TEXT, currency TEXT, createdAt DATETIME
    )
  `)
  await prisma.$executeRawUnsafe(`
    CREATE TABLE DailySalesClosing (
      id TEXT PRIMARY KEY, organizationId TEXT, closingDate TEXT,
      currency TEXT, openingFloat REAL, recordedCashCollected REAL,
      cashPayouts REAL, expectedCash REAL, countedCash REAL,
      discrepancy REAL, notes TEXT, status TEXT, closedAt DATETIME,
      closedByUserId TEXT, closedByName TEXT, createdAt DATETIME, updatedAt DATETIME
    )
  `)
})

beforeEach(async () => {
  for (const table of [
    "DailySalesClosing",
    "PaymentAllocation",
    "SaleItem",
    "Payment",
    "Order",
    "Sale"
  ]) {
    await prisma.$executeRawUnsafe(`DELETE FROM "${table}"`)
  }
  measurements.statements.length = 0
  measurements.operations.length = 0
})

afterAll(async () => {
  await prisma.$disconnect()
  vi.unstubAllEnvs()
})

async function addSale(
  id: string,
  date: string,
  total: number,
  {
    organizationId = "org",
    customerId = "customer" as string | null,
    currency = "MXN",
    status = "COMPLETED",
    voidedAt = null as string | null,
    voidReason = null as string | null
  } = {}
) {
  await prisma.$executeRaw`
    INSERT INTO Sale VALUES (
      ${id}, ${organizationId}, ${customerId}, ${status}, 'DINE_IN',
      ${currency}, ${total}, ${new Date(date)},
      ${voidedAt ? new Date(voidedAt) : null}, ${voidReason}
    )
  `
}

async function addPayment(
  id: string,
  saleId: string,
  date: string,
  amountMinor: number,
  { origin = "SALE", status = "ACTIVE" } = {}
) {
  await prisma.$executeRaw`
    INSERT INTO Payment VALUES (
      ${id}, 'org', ${status}, ${origin}, 'MXN', ${amountMinor}, 'CASH',
      ${new Date(date)}
    )
  `
  await prisma.$executeRaw`
    INSERT INTO PaymentAllocation VALUES (
      ${`allocation-${id}`}, ${saleId}, ${id}, ${amountMinor}
    )
  `
}

describe("closing report query baseline", () => {
  it("uses the saved closing currency for report totals", async () => {
    const date = "2026-11-30"
    const mxnSaleDate = "2026-11-30T12:00:00-06:00"
    await addSale("mxn-sale", mxnSaleDate, 100, { currency: "MXN" })
    await addSale("usd-sale", "2026-11-30T13:00:00-06:00", 200, {
      currency: "USD"
    })
    await addPayment("mxn-payment", "mxn-sale", mxnSaleDate, 10000)
    const timestamp = new Date(mxnSaleDate)
    await prisma.$executeRaw`
      INSERT INTO DailySalesClosing (
        id, organizationId, closingDate, currency, openingFloat,
        recordedCashCollected, cashPayouts, expectedCash, countedCash,
        discrepancy, notes, status, closedAt, closedByUserId, closedByName,
        createdAt, updatedAt
      ) VALUES (
        'closing-mxn', 'org', ${date}, 'MXN', 0,
        100, 0, 100, 100, 0, null, 'CLOSED', ${timestamp}, 'user', 'Cashier',
        ${timestamp}, ${timestamp}
      )
    `

    const closing = await getSalesClosingData("org", date)

    expect(closing).toMatchObject({
      currency: "MXN",
      todayOrders: 1,
      todaySales: 100,
      todayCollected: 100,
      cashClosing: { currency: "MXN" }
    })
  })

  it("uses the same local day as transactions for late-night sales and payments", async () => {
    const evening = "2026-11-30T19:00:00-06:00"
    const lateNight = "2026-11-30T23:30:00-06:00"
    const midnight = "2026-12-01T00:00:00-06:00"
    await addSale("evening", evening, 50)
    await addSale("late-night", lateNight, 100)
    await addSale("midnight", midnight, 200)
    await addPayment("evening-payment", "evening", evening, 5000)
    await addPayment("late-night-payment", "late-night", lateNight, 10000)
    await addPayment("midnight-payment", "midnight", midnight, 20000)

    vi.useFakeTimers({ toFake: ["Date"] })
    try {
      vi.setSystemTime(new Date(lateNight))
      const localDate = "2026-11-30"
      const transactions = parseSalesTransactionsSearchParams({
        range: "custom",
        from: localDate,
        to: localDate
      })
      expect(transactions).toMatchObject({
        valid: true,
        filters: {
          startDate: new Date("2026-11-30T00:00:00-06:00"),
          endDate: new Date(midnight)
        }
      })

      expect(resolveSalesClosingDateValue("2026-12-01")).toBe(localDate)
      const closing = await getSalesClosingData("org")
      expect(closing).toMatchObject({
        selectedDateValue: localDate,
        todayOrders: 2,
        todaySales: 150,
        todayCollected: 150,
        previous: { orders: 0 }
      })
      expect(closing.hourly.find(bucket => bucket.hour === 19)).toMatchObject({
        todayOrders: 1,
        todayCollected: 50
      })
      expect(closing.hourly.find(bucket => bucket.hour === 23)).toMatchObject({
        todayOrders: 1,
        todayCollected: 100
      })

      const dashboard = await getSalesDashboardData("org", "7d")
      expect(dashboard).toMatchObject({ todayOrders: 2, todayCollected: 150 })
      expect(dashboard.chart.at(-1)).toMatchObject({
        label: "30 nov",
        orders: 2,
        sales: 150
      })
      expect(dashboard.collectionChart.at(-1)).toMatchObject({
        label: "30 nov",
        CASH: 150
      })

      vi.setSystemTime(new Date(midnight))
      const nextClosing = await getSalesClosingData("org")
      expect(nextClosing).toMatchObject({
        selectedDateValue: "2026-12-01",
        todaySales: 200,
        previous: { sales: 150 }
      })
      expect(
        nextClosing.hourly.find(bucket => bucket.hour === 0)
      ).toMatchObject({
        todayOrders: 1,
        todayCollected: 200
      })

      const yearly = await getSalesDashboardData("org", "1y")
      expect(yearly.chart.slice(-2).map(bucket => bucket.sales)).toEqual([
        150, 200
      ])
      expect(
        yearly.collectionChart.slice(-2).map(bucket => bucket.CASH)
      ).toEqual([150, 200])
    } finally {
      vi.useRealTimers()
    }
  })

  it("preserves the complete report across two-day boundaries", async () => {
    await addSale("previous", "2026-10-29T00:00:00-06:00", 50)
    await addSale("today", "2026-10-30T00:00:00-06:00", 100)
    await addSale("tomorrow", "2026-10-31T00:00:00-06:00", 900)
    await addSale("too-old", "2026-10-28T23:59:59-06:00", 800)
    await addSale("other-org", "2026-10-30T00:00:00-06:00", 700, {
      organizationId: "other"
    })
    await addSale("other-currency", "2026-10-30T00:00:00-06:00", 600, {
      currency: "USD"
    })
    await addSale("voided", "2026-10-30T00:00:00-06:00", 30, { status: "VOID" })
    await addPayment(
      "previous-paid",
      "previous",
      "2026-10-29T00:00:00-06:00",
      5000
    )
    await addPayment("deposit", "today", "2026-10-30T00:00:00-06:00", 4000)
    await addPayment("collected", "today", "2026-10-30T00:30:00-06:00", 6000, {
      origin: "RECEIVABLE"
    })
    await addPayment(
      "void-payment",
      "today",
      "2026-10-30T00:30:00-06:00",
      1000,
      {
        status: "VOID"
      }
    )
    await addPayment(
      "tomorrow-paid",
      "tomorrow",
      "2026-10-31T00:00:00-06:00",
      90000
    )
    await prisma.$executeRaw`
      INSERT INTO SaleItem VALUES ('item', 'today', 'Taco', 2, 100)
    `

    measurements.statements.length = 0
    measurements.operations.length = 0
    const startedAt = performance.now()
    const report = await getSalesClosingData("org", "2026-10-30")
    console.info("Closing fixture measurement", {
      reportMs: Math.round(performance.now() - startedAt),
      statements: measurements.statements.length,
      summedStatementMs: measurements.statements.reduce(
        (sum, row) => sum + row.duration,
        0
      ),
      statementMs: measurements.statements.map(row => row.duration),
      operations: measurements.operations
    })

    expect(report).toMatchSnapshot()
    expect(measurements.statements).toHaveLength(14)
    expect(measurements.operations).toHaveLength(9)
    expect(report.todaySales).toBe(100)
    expect(report.previous.sales).toBe(50)
    expect(report.todayCollected).toBe(100)
    expect(report.todayCreditGenerated).toBe(60)
    expect(report.hasCreditHistory).toBe(true)

    const nextDayReport = await getSalesClosingData("org", "2026-10-31")
    expect(nextDayReport.todaySales).toBe(900)
    expect(nextDayReport.todayCollected).toBe(900)
    expect(nextDayReport.previous.sales).toBe(100)
    expect(nextDayReport.previous.collected).toBe(100)
    expect(nextDayReport.previous.creditGenerated).toBe(60)
    expect(await getSalesClosingData("org", "2026-10-30")).toEqual(report)
  })

  it("counts voided sales by void date and merges normalized reasons", async () => {
    await addSale("v-created-before", "2026-10-29T10:00:00Z", 40, {
      status: "VOID",
      voidedAt: "2026-10-30T10:00:00Z",
      voidReason: "WRONG_ITEMS"
    })
    await addSale("v-same-day", "2026-10-30T09:00:00Z", 25.5, {
      status: "VOID",
      voidedAt: "2026-10-30T11:00:00Z",
      voidReason: "Productos incorrectos"
    })
    await addSale("v-later", "2026-10-30T09:00:00Z", 10, {
      status: "VOID",
      voidedAt: "2026-10-31T11:00:00Z",
      voidReason: "TEST_SALE"
    })
    await addSale("v-legacy", "2026-10-30T09:00:00Z", 5, { status: "VOID" })

    const report = await getSalesClosingData("org", "2026-10-30")
    expect(report.voidedSales).toBe(3)
    expect(report.voidedAmount).toBe(70.5)
    expect(report.voidedByReason).toEqual([
      { reason: "Productos incorrectos", sales: 2, amount: 65.5 },
      { reason: null, sales: 1, amount: 5 }
    ])
  })

  it("uses the sale reason or falls back to the linked order reason", async () => {
    const voidedAt = "2026-10-30T10:00:00Z"
    await addSale("order-only", voidedAt, 20, { status: "VOID", voidedAt })
    await addSale("sale-first", voidedAt, 30, {
      status: "VOID",
      voidedAt,
      voidReason: "Productos incorrectos"
    })
    await addSale("other-detail", voidedAt, 40, {
      status: "VOID",
      voidedAt,
      voidReason: "Cliente se fue"
    })
    await addSale("empty-reason", voidedAt, 10, {
      status: "VOID",
      voidedAt,
      voidReason: " "
    })
    await addSale("no-reason", voidedAt, 5, { status: "VOID", voidedAt })
    await prisma.$executeRaw`
      INSERT INTO "Order" VALUES
        ('o1', 'org', 'order-only', 'Cliente se fue'),
        ('o2', 'org', 'sale-first', 'Otro motivo'),
        ('o3', 'org', 'empty-reason', 'Cliente canceló')
    `

    const report = await getSalesClosingData("org", "2026-10-30")
    expect(report.voidedSales).toBe(5)
    expect(report.voidedAmount).toBe(105)
    expect(report.voidedByReason).toEqual([
      { reason: "Cliente se fue", sales: 2, amount: 60 },
      { reason: "Productos incorrectos", sales: 1, amount: 30 },
      { reason: "Cliente canceló", sales: 1, amount: 10 },
      { reason: null, sales: 1, amount: 5 }
    ])
  })

  it("returns an empty report for an organization without sales", async () => {
    expect(await getSalesClosingData("empty", "2026-10-30")).toMatchSnapshot()
  })

  it("does not query the database for a missing organization", async () => {
    const report = await getSalesClosingData("", "2026-10-30")
    expect(report.todaySales).toBe(0)
    expect(report.hasCreditHistory).toBe(false)
    expect(measurements.statements).toHaveLength(0)
  })

  it.each([
    { name: "unpaid credit", total: 0.29, payments: [], expected: true },
    {
      name: "fully paid at sale through multiple allocations",
      total: 0.29,
      payments: [
        { amount: 10, origin: "SALE", status: "ACTIVE" },
        { amount: 19, origin: "SALE", status: "ACTIVE" }
      ],
      expected: false
    },
    {
      name: "historical credit subsequently settled",
      total: 100,
      payments: [
        { amount: 4000, origin: "SALE", status: "ACTIVE" },
        { amount: 6000, origin: "RECEIVABLE", status: "ACTIVE" }
      ],
      expected: true
    },
    {
      name: "voided original payment",
      total: 100,
      payments: [{ amount: 10000, origin: "SALE", status: "VOID" }],
      expected: true
    },
    {
      name: "overpaid original sale",
      total: 100,
      payments: [{ amount: 11000, origin: "SALE", status: "ACTIVE" }],
      expected: false
    },
    { name: "zero-total sale", total: 0, payments: [], expected: false }
  ])(
    "preserves credit history for $name",
    async ({ total, payments, expected }) => {
      await addSale("historical", "2020-01-01T00:00:00Z", total)
      for (const [index, payment] of payments.entries()) {
        await addPayment(
          `payment-${index}`,
          "historical",
          "2020-01-01T00:00:00Z",
          payment.amount,
          payment
        )
      }

      const report = await getSalesClosingData("org", "2026-10-30")
      expect(report.hasCreditHistory).toBe(expected)
      expect(report.todaySales).toBe(0)
    }
  )

  it("keeps credit history organization-wide and currency-independent", async () => {
    await addSale("usd-credit", "2020-01-01T00:00:00Z", 50, {
      currency: "USD"
    })
    await addSale("latest-mxn", "2026-10-30T00:00:00Z", 0)
    const report = await getSalesClosingData("org", "2026-10-30")
    expect(report.currency).toBe("MXN")
    expect(report.hasCreditHistory).toBe(true)
  })

  it("excludes voided, anonymous and other-organization credit", async () => {
    await addSale("void-credit", "2020-01-01T00:00:00Z", 100, {
      status: "VOID"
    })
    await addSale("anonymous", "2020-01-01T00:00:00Z", 100)
    await prisma.$executeRaw`UPDATE Sale SET customerId = NULL WHERE id = 'anonymous'`
    await addSale("foreign", "2020-01-01T00:00:00Z", 100, {
      organizationId: "other"
    })
    expect(
      (await getSalesClosingData("org", "2026-10-30")).hasCreditHistory
    ).toBe(false)
    expect(
      (await getSalesClosingData("org' OR 1=1 --", "2026-10-30"))
        .hasCreditHistory
    ).toBe(false)
  })

  it("compares rolling periods with the same number of days", async () => {
    vi.useFakeTimers({ toFake: ["Date"] })
    try {
      vi.setSystemTime(new Date("2026-11-13T12:00:00-06:00"))
      const start = new Date("2026-09-11T12:00:00-06:00")
      for (let day = 0; day < 64; day++) {
        const saleDate = new Date(start.getTime() + day * 86_400_000)
        await addSale(`daily-${day}`, saleDate.toISOString(), 10, {
          customerId: null
        })
      }

      const dashboard = await getSalesDashboardData("org", "1m")

      expect(dashboard.periodOrders).toBe(32)
      expect(dashboard.previousPeriod).toMatchObject({
        orders: 32,
        sales: 320
      })
    } finally {
      vi.useRealTimers()
    }
  })
})
