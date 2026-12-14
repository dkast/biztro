"use server"

import { cacheLife, cacheTag } from "next/cache"

import prisma from "@/lib/prisma"
import { SubscriptionStatus } from "@/lib/types/billing"
import type { PaymentTiming } from "@/lib/types/order"
import type {
  OrganizationPaymentSettings,
  OrganizationSalesAndPaymentSettings
} from "@/lib/types/payments"
import { getCacheBustedImageUrl } from "@/lib/utils"

/**
 * Retrieves an organization by its ID.
 *
 * @param id - The ID of the organization to retrieve.
 * @returns A promise that resolves to the organization object.
 */
export async function getOrganization(id: string) {
  const org = await prisma.organization.findUnique({
    where: {
      id
    }
  })

  if (org?.banner) {
    org.banner = getCacheBustedImageUrl(org.banner, org.updatedAt)
  }

  if (org?.logo) {
    org.logo = getCacheBustedImageUrl(org.logo, org.updatedAt)
  }

  return org
}

export async function getOrganizationPaymentSettings(
  organizationId: string
): Promise<OrganizationPaymentSettings | null> {
  "use cache: private"
  cacheLife({ stale: 60 })

  if (!organizationId) return null

  cacheTag(`payment-settings-${organizationId}`)

  const settings = await prisma.organization.findUnique({
    where: { id: organizationId },
    select: {
      acceptsCash: true,
      acceptsCard: true,
      acceptsTransfer: true,
      acceptsCodi: true,
      acceptsVoucher: true,
      creditEnabled: true,
      paymentTiming: true
    }
  })

  return settings
    ? { ...settings, paymentTiming: settings.paymentTiming as PaymentTiming }
    : null
}

export type OrganizationSalesSettingsSnapshot = {
  settings: OrganizationSalesAndPaymentSettings
  activeKitchenOrders: number
  pendingKitchenVoids: number
}

export async function getOrganizationSalesAndPaymentSettings(
  organizationId: string
): Promise<OrganizationSalesSettingsSnapshot | null> {
  "use cache: private"
  cacheLife({ stale: 30 })

  if (!organizationId) return null

  cacheTag(`payment-settings-${organizationId}`)
  cacheTag(`sales-settings-${organizationId}`)
  cacheTag(`orders-${organizationId}`)

  const [settings, activeKitchenOrders, pendingKitchenVoids] =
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
          cashRegisterEnabled: true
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

  if (!settings) return null

  return {
    settings: {
      ...settings,
      paymentTiming: settings.paymentTiming as PaymentTiming
    },
    activeKitchenOrders,
    pendingKitchenVoids
  }
}

/**
 * Retrieves an organization by its subdomain.
 *
 * @param subdomain - The subdomain of the organization.
 * @returns A promise that resolves to the organization object.
 */
export async function getOrganizationBySlug(slug: string) {
  const org = await prisma.organization.findUnique({
    where: {
      slug
    }
  })

  if (org?.banner) {
    org.banner = getCacheBustedImageUrl(org.banner, org.updatedAt)
  }

  if (org?.logo) {
    org.logo = getCacheBustedImageUrl(org.logo, org.updatedAt)
  }

  return org
}

/**
 * Retrieves the onboarding status of an organization.
 *
 * @param id - The ID of the organization.
 * @returns A promise that resolves to the organization's onboarding status.
 */
export async function getOrganizationOnboardingStatus(id: string) {
  return await prisma.organization.findUnique({
    where: {
      id
    },
    select: {
      id: true,
      name: true,
      slug: true,
      banner: true,
      logo: true,
      location: {
        select: {
          id: true
        }
      },
      _count: {
        select: {
          menuItems: true
        }
      }
    }
  })
}

/**
 * Retrieves all active organizations.
 * @returns A promise that resolves to an array of organizations with their subdomains.
 */
export async function getAllActiveOrganizations() {
  return await prisma.organization.findMany({
    where: {
      OR: [
        { status: SubscriptionStatus.ACTIVE },
        { status: SubscriptionStatus.TRIALING },
        { status: SubscriptionStatus.SPONSORED }
      ]
    },
    select: {
      slug: true
    }
  })
}
