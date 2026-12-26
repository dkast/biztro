"use server"

import { cacheLife, cacheTag } from "next/cache"

import { calculateBalanceMinor, currencyToMinorUnits } from "@/lib/payments"
import prisma from "@/lib/prisma"
import type { PaymentTiming } from "@/lib/types/order"
import {
  paymentMethodValues,
  type OrganizationPaymentSettings,
  type OrganizationSalesAndPaymentSettings,
  type PaymentMethod
} from "@/lib/types/payments"

export type PaymentFeatureState = OrganizationSalesAndPaymentSettings & {
  acceptedMethods: PaymentMethod[]
  hasCreditHistory: boolean
  outstandingMinor: number
  customersWithBalance: number
  openSales: number
  openOrders: number
  hasSalesHistory: boolean
  activeKitchenOrders: number
  pendingKitchenVoids: number
  hasCashClosingHistory: boolean
}

function getAcceptedMethods(
  settings: OrganizationPaymentSettings
): PaymentMethod[] {
  const settingKeys = {
    CASH: "acceptsCash",
    CARD: "acceptsCard",
    TRANSFER: "acceptsTransfer",
    CODI: "acceptsCodi",
    VOUCHER: "acceptsVoucher"
  } as const

  return paymentMethodValues.filter(method => settings[settingKeys[method]])
}

export type PaymentSettingsState = OrganizationSalesAndPaymentSettings & {
  acceptedMethods: PaymentMethod[]
  openOrders: number
  hasSalesHistory: boolean
  activeKitchenOrders: number
  pendingKitchenVoids: number
  hasCashClosingHistory: boolean
}

type CreditSummary = {
  hasCreditHistory: boolean
  outstandingMinor: number
  customersWithBalance: number
  openSales: number
}

export async function getPaymentSettingsState(
  organizationId: string
): Promise<PaymentSettingsState | null> {
  "use cache: private"
  cacheLife({ stale: 30 })

  if (!organizationId) return null

  cacheTag(`payment-settings-${organizationId}`)
  cacheTag(`sales-settings-${organizationId}`)
  cacheTag(`orders-${organizationId}`)
  cacheTag(`sales-${organizationId}`)

  const [organization, activeKitchenOrders, pendingKitchenVoids] =
    await Promise.all([
      prisma.organization.findUnique({
        where: { id: organizationId },
        select: {
          acceptsCash: true,
          acceptsCard: true,
          acceptsTransfer: true,
          acceptsCodi: true,
          acceptsVoucher: true,
          creditEnabled: true,
          paymentTiming: true,
          salesEnabled: true,
          kdsEnabled: true,
          cashRegisterEnabled: true,
          _count: {
            select: {
              orders: { where: { status: "OPEN" } },
              sales: true,
              dailySalesClosings: true
            }
          }
        }
      }),
      prisma.order.count({
        where: {
          organizationId,
          routedToKitchen: true,
          status: { in: ["OPEN", "SETTLED"] },
          kitchenStatus: { in: ["NEW", "PREPARING"] }
        }
      }),
      prisma.order.count({
        where: {
          organizationId,
          routedToKitchen: true,
          status: "CANCELLED",
          cancellationAcknowledgedAt: null
        }
      })
    ])

  if (!organization) return null

  const settings: OrganizationSalesAndPaymentSettings = {
    acceptsCash: organization.acceptsCash,
    acceptsCard: organization.acceptsCard,
    acceptsTransfer: organization.acceptsTransfer,
    acceptsCodi: organization.acceptsCodi,
    acceptsVoucher: organization.acceptsVoucher,
    creditEnabled: organization.creditEnabled,
    paymentTiming: organization.paymentTiming as PaymentTiming,
    salesEnabled: organization.salesEnabled,
    kdsEnabled: organization.kdsEnabled,
    cashRegisterEnabled: organization.cashRegisterEnabled
  }

  return {
    ...settings,
    acceptedMethods: getAcceptedMethods(settings),
    openOrders: organization._count.orders,
    hasSalesHistory: organization._count.sales > 0,
    activeKitchenOrders,
    pendingKitchenVoids,
    hasCashClosingHistory: organization._count.dailySalesClosings > 0
  }
}

async function getCreditSummary(
  organizationId: string
): Promise<CreditSummary> {
  "use cache: private"
  cacheLife({ stale: 30 })

  cacheTag(`receivables-${organizationId}`)

  const sales = await prisma.sale.findMany({
    where: { organizationId, status: "COMPLETED" },
    select: {
      customerId: true,
      total: true,
      paymentAllocations: {
        select: {
          amountMinor: true,
          payment: {
            select: {
              status: true,
              origin: true
            }
          }
        }
      }
    }
  })

  let hasCreditHistory = false
  let outstandingMinor = 0
  let openSales = 0
  const customersWithBalance = new Set<string>()

  for (const sale of sales) {
    const totalMinor = currencyToMinorUnits(sale.total)
    let paidAtSaleMinor = 0
    let paidMinor = 0

    for (const allocation of sale.paymentAllocations) {
      if (allocation.payment.status !== "ACTIVE") continue

      paidMinor += allocation.amountMinor
      if (allocation.payment.origin === "SALE") {
        paidAtSaleMinor += allocation.amountMinor
      }
    }

    if (sale.customerId && totalMinor > paidAtSaleMinor) {
      hasCreditHistory = true
    }

    const balanceMinor = calculateBalanceMinor(totalMinor, paidMinor)
    if (balanceMinor === 0 || !sale.customerId) continue

    outstandingMinor += balanceMinor
    openSales += 1
    customersWithBalance.add(sale.customerId)
  }

  return {
    hasCreditHistory,
    outstandingMinor,
    customersWithBalance: customersWithBalance.size,
    openSales
  }
}

export async function getPaymentFeatureState(
  organizationId: string
): Promise<PaymentFeatureState | null> {
  if (!organizationId) return null

  const [settings, creditSummary] = await Promise.all([
    getPaymentSettingsState(organizationId),
    getCreditSummary(organizationId)
  ])

  if (!settings) return null

  return { ...settings, ...creditSummary }
}
