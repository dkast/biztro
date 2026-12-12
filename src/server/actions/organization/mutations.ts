"use server"

import * as Sentry from "@sentry/nextjs"
import { updateTag } from "next/cache"
import { headers } from "next/headers"
import { z } from "zod/v4"

import { getOrganizationBySlug } from "@/server/actions/organization/queries"
import { getCurrentSubscription } from "@/server/actions/subscriptions/queries"
import { publishOrderChange } from "@/server/orders/realtime"
import { auth } from "@/lib/auth"
import { calculateBalanceMinor, currencyToMinorUnits } from "@/lib/payments"
import prisma from "@/lib/prisma"
import { deleteOrganizationAssetsFromR2 } from "@/lib/r2"
import {
  actionClient,
  authActionClient,
  authMemberActionClient
} from "@/lib/safe-actions"
import {
  organizationPaymentSettingsSchema,
  orgSchema
} from "@/lib/types/organization"
import { organizationSalesOperationSettingsSchema } from "@/lib/types/payments"

/**
 * Bootstrap an organization by creating a new organization with the provided name, description, and subdomain.
 *
 * @param name - The name of the organization.
 * @param description - The description of the organization.
 * @param slug - The slug of the organization.
 * @returns An object indicating the success or failure of the operation.
 */
export const bootstrapOrg = authActionClient
  .inputSchema(orgSchema)
  .action(
    async ({ parsedInput: { name, description, slug }, ctx: { user } }) => {
      try {
        if (user?.id === undefined) {
          return {
            failure: {
              reason: "No se pudo obtener el usuario actual"
            }
          }
        }

        // Verify if the slug is already taken
        const existingOrg = await auth.api.checkOrganizationSlug({
          body: { slug },
          headers: await headers()
        })

        if (!existingOrg.status) {
          return {
            failure: {
              reason: "El subdominio ya está en uso"
            }
          }
        }

        // Create the organization
        const org = await auth.api.createOrganization({
          body: {
            name,
            slug,
            keepCurrentActiveOrganization: true,
            userId: user.id,
            description: description ?? "",
            status: "ACTIVE",
            plan: "BASIC",
            banner: "",
            updatedAt: new Date().toISOString()
          },
          headers: await headers()
        })

        if (!org) {
          return {
            failure: {
              reason: "No se pudo crear la organización"
            }
          }
        }

        // Set the new organization as the active one
        const data = await auth.api.setActiveOrganization({
          body: { organizationId: org.id },
          headers: await headers()
        })

        if (!data) {
          return {
            failure: {
              reason: "No se pudo establecer la organización activa"
            }
          }
        }

        updateTag("organizations-list")
        updateTag("organization-current")
        updateTag("membership-current")
        updateTag("membership-current-role")
        updateTag("permissions-all")
        updateTag("page-settings")
        updateTag("page-settings-members")
        if (org?.id) {
          updateTag(`organization-${org.id}`)
          updateTag(`organization-${org.id}-members`)
          updateTag(`organization-${org.id}-subscription`)
        }
        updateTag(`subscription-current`)

        return {
          success: {
            id: org.id,
            name: org.name,
            slug: org.slug,
            description: org.description ?? description ?? null,
            status: (org.status ?? "ACTIVE") as
              | "ACTIVE"
              | "TRIALING"
              | "CANCELED"
              | "INCOMPLETE"
              | "INCOMPLETE_EXPIRED"
              | "PAST_DUE"
              | "UNPAID"
              | "PAUSED"
              | "SPONSORED",
            plan: (org.plan ?? "BASIC") as "BASIC" | "PRO",
            logo: org.logo ?? null,
            banner: org.banner ?? null
          }
        }
      } catch (error) {
        let message
        if (typeof error === "string") {
          message = error
        } else if (error instanceof Error) {
          message = error.message
          if (message.includes("slug")) {
            message = "El subdominio ya está en uso"
          }
        }
        console.error("Error bootstrapping organization:", error)
        Sentry.captureException(error, {
          tags: { section: "organization-mutations", operation: "bootstrap" },
          extra: { slug, name }
        })
        return {
          failure: {
            reason: message
          }
        }
      }
    }
  )

/**
 * Creates a new organization.
 *
 * @param name - The name of the organization.
 * @param description - The description of the organization.
 * @param slug - The slug of the organization.
 * @returns An object indicating the success or failure of the operation.
 */
export const createOrg = authActionClient
  .inputSchema(orgSchema)
  .action(
    async ({ parsedInput: { name, description, slug }, ctx: { user } }) => {
      try {
        if (user?.id === undefined) {
          return {
            failure: {
              reason: "No se pudo obtener el usuario actual"
            }
          }
        }
        if (!slug) {
          return {
            failure: {
              reason: "Subdominio es requerido"
            }
          }
        }

        // Verify if the slug is already taken via Better Auth
        const existingOrg = await auth.api.checkOrganizationSlug({
          body: { slug },
          headers: await headers()
        })

        if (!existingOrg.status) {
          return {
            failure: {
              reason: "El subdominio ya está en uso"
            }
          }
        }

        // Create organization through Better Auth server API
        const org = await auth.api.createOrganization({
          body: {
            name,
            slug,
            keepCurrentActiveOrganization: true,
            userId: user.id,
            description: description ?? "",
            status: "ACTIVE",
            plan: "BASIC",
            banner: "",
            updatedAt: new Date().toISOString()
          },
          headers: await headers()
        })

        if (!org) {
          return {
            failure: {
              reason: "No se pudo crear la organización"
            }
          }
        }

        updateTag("organizations-list")
        if (org.id) {
          updateTag(`organization-${org.id}`)
          updateTag(`organization-${org.id}-members`)
          updateTag(`organization-${org.id}-subscription`)
        }

        return { success: true }
      } catch (error) {
        let message
        if (typeof error === "string") {
          message = error
        } else if (error instanceof Error) {
          message = error.message
        }
        console.error("Error creating organization via Better Auth:", error)
        Sentry.captureException(error, {
          tags: { section: "organization-mutations", operation: "create" },
          extra: { slug, name }
        })
        return {
          failure: {
            reason: message
          }
        }
      }
    }
  )

/**
 * Updates an organization.
 *
 * @param id - The ID of the organization to update.
 * @param name - The new name of the organization.
 * @param description - The new description of the organization.
 * @param slug - The new slug of the organization.
 * @returns An object indicating the success or failure of the update operation.
 */
export const updateOrg = authActionClient
  .inputSchema(orgSchema)
  .action(async ({ parsedInput: { id, name, description, slug } }) => {
    try {
      if (!id) {
        return {
          failure: {
            reason: "ID de organización es requerido"
          }
        }
      }
      // Verify if the slug is already taken using Better Auth server API
      if (slug) {
        let existingSlug: { status?: boolean } | null = null
        try {
          existingSlug = await auth.api.checkOrganizationSlug({
            body: { slug },
            headers: await headers()
          })
        } catch (err) {
          // If the external API throws (for example, when slug is taken),
          // don't return early — treat as 'not available' and verify ownership below.
          console.warn("checkOrganizationSlug failed:", err)
          Sentry.captureException(err, {
            tags: { section: "organization-mutations", operation: "checkSlug" },
            extra: { slug }
          })
          existingSlug = null
        }

        // checkOrganizationSlug returns status: true when available
        if (!existingSlug?.status) {
          // If slug appears taken or check failed, verify it's not taken by this same org
          const maybeOrg = await getOrganizationBySlug(slug)

          if (maybeOrg && maybeOrg.id !== id) {
            throw new Error("El subdominio ya está en uso")
          }
        }
      }

      // Update organization using Better Auth server API
      const org = await auth.api.updateOrganization({
        body: {
          data: {
            name,
            slug,
            description: description ?? ""
          },
          organizationId: id as string
        },
        headers: await headers()
      })

      if (!org) {
        return {
          failure: {
            reason: "No se pudo actualizar la organización"
          }
        }
      }

      updateTag("organizations-list")
      updateTag("organization-current")
      updateTag("page-settings")
      updateTag("page-settings-members")
      updateTag("subscription-current")
      updateTag("permissions-all")
      updateTag("membership-current")
      updateTag("membership-current-role")
      updateTag(`organization-${id}`)
      updateTag(`organization-${id}-members`)
      updateTag(`organization-${id}-subscription`)

      return { success: true }
    } catch (error) {
      let message
      if (typeof error === "string") {
        message = error
      } else if (error instanceof Error) {
        message = error.message
      }
      return {
        failure: {
          reason: message
        }
      }
    }
  })

export const saveOrganizationPaymentSettings = authMemberActionClient
  .inputSchema(organizationPaymentSettingsSchema)
  .action(async ({ parsedInput, ctx: { member } }) => {
    const organizationId = member.organizationId

    if (!organizationId) {
      return {
        failure: {
          reason: "No se pudo obtener la organización actual"
        }
      }
    }

    if (member.role !== "owner") {
      return {
        failure: {
          reason:
            "Solo el propietario puede actualizar la configuración de pagos"
        }
      }
    }

    const result = await prisma.$transaction(async tx => {
      const organization = await tx.organization.findUnique({
        where: { id: organizationId },
        select: {
          id: true,
          acceptsCash: true,
          acceptsCard: true,
          acceptsTransfer: true,
          acceptsCodi: true,
          acceptsVoucher: true,
          creditEnabled: true,
          paymentTiming: true
        }
      })

      if (!organization) {
        return { failure: "No se pudo obtener la organización actual" as const }
      }

      const settingKeys = [
        "acceptsCash",
        "acceptsCard",
        "acceptsTransfer",
        "acceptsCodi",
        "acceptsVoucher",
        "creditEnabled",
        "paymentTiming"
      ] as const
      if (settingKeys.every(key => organization[key] === parsedInput[key])) {
        return { success: true as const, changed: false }
      }

      if (!parsedInput.creditEnabled) {
        const sales = await tx.sale.findMany({
          where: {
            organizationId,
            status: "COMPLETED"
          },
          select: {
            total: true,
            paymentAllocations: {
              select: {
                amountMinor: true,
                payment: {
                  select: { status: true }
                }
              }
            }
          }
        })

        const hasOutstandingBalance = sales.some(sale => {
          const paidMinor = sale.paymentAllocations.reduce(
            (total, allocation) =>
              allocation.payment.status === "ACTIVE"
                ? total + allocation.amountMinor
                : total,
            0
          )

          return (
            calculateBalanceMinor(currencyToMinorUnits(sale.total), paidMinor) >
            0
          )
        })

        if (hasOutstandingBalance) {
          return {
            failure:
              "No puedes deshabilitar el crédito mientras existan saldos pendientes" as const
          }
        }
      }

      await tx.organization.update({
        where: { id: organizationId },
        data: parsedInput
      })

      return { success: true as const, changed: true }
    })

    if ("failure" in result) {
      return { failure: { reason: result.failure } }
    }
    if (!result.changed) return { success: true }

    updateTag(`organization-${organizationId}`)
    updateTag("organization-current")
    updateTag("page-settings")
    updateTag(`payment-settings-${organizationId}`)
    updateTag(`sales-settings-${organizationId}`)
    updateTag(`sales-${organizationId}`)
    updateTag(`receivables-${organizationId}`)
    await publishOrderChange(organizationId, "settings")

    return { success: true }
  })

export const saveOrganizationSalesSettings = authMemberActionClient
  .inputSchema(organizationSalesOperationSettingsSchema)
  .action(async ({ parsedInput, ctx: { member } }) => {
    const organizationId = member.organizationId

    if (!organizationId) {
      return {
        failure: {
          reason: "No se pudo obtener la organización actual"
        }
      }
    }

    if (member.role !== "owner") {
      return {
        failure: {
          reason:
            "Solo el propietario puede actualizar la configuración de ventas y operación"
        }
      }
    }

    const result = await prisma.$transaction(async tx => {
      const organization = await tx.organization.findUnique({
        where: { id: organizationId },
        select: {
          id: true,
          salesEnabled: true,
          kdsEnabled: true,
          cashRegisterEnabled: true
        }
      })

      if (!organization) {
        return { failure: "No se pudo obtener la organización actual" as const }
      }

      const settingKeys = [
        "salesEnabled",
        "kdsEnabled",
        "cashRegisterEnabled"
      ] as const
      if (settingKeys.every(key => organization[key] === parsedInput[key])) {
        return { success: true as const, changed: false }
      }

      if (organization.kdsEnabled && !parsedInput.kdsEnabled) {
        const [activeKitchenOrders, pendingKitchenVoids] = await Promise.all([
          tx.order.count({
            where: {
              organizationId,
              routedToKitchen: true,
              status: { in: ["OPEN", "SETTLED"] },
              kitchenStatus: { in: ["NEW", "PREPARING"] }
            }
          }),
          tx.order.count({
            where: {
              organizationId,
              routedToKitchen: true,
              status: "CANCELLED",
              cancellationAcknowledgedAt: null
            }
          })
        ])

        const totalPending = activeKitchenOrders + pendingKitchenVoids
        if (totalPending > 0) {
          return {
            failure: `No puedes desactivar la pantalla de cocina mientras haya ${totalPending} ${totalPending === 1 ? "comanda o cancelación pendiente" : "comandas o cancelaciones pendientes"} en cocina`
          }
        }
      }

      await tx.organization.update({
        where: { id: organizationId },
        data: parsedInput
      })

      return { success: true as const, changed: true }
    })

    if ("failure" in result) {
      return { failure: { reason: result.failure } }
    }
    if (!result.changed) return { success: true }

    updateTag(`organization-${organizationId}`)
    updateTag("organization-current")
    updateTag("page-settings")
    updateTag(`payment-settings-${organizationId}`)
    updateTag(`sales-settings-${organizationId}`)
    updateTag(`orders-${organizationId}`)
    updateTag(`sales-${organizationId}`)
    await publishOrderChange(organizationId, "settings")

    return { success: true }
  })

/**
 * Join the waitlist with the provided email.
 *
 * @param {string} email - The email to join the waitlist with.
 * @returns {Promise<{ success: { email: string } } | { failure: { reason: string } }>} - A promise that resolves to an object indicating the success or failure of joining the waitlist.
 */
export const joinWaitlist = actionClient
  .inputSchema(
    z.object({
      email: z.email()
    })
  )
  .action(async ({ parsedInput: { email } }) => {
    try {
      const waitlist = await prisma.waitlist.findUnique({
        where: {
          email: email
        }
      })

      if (waitlist) {
        throw new Error("Ya estás en la lista de espera")
      }

      await prisma.waitlist.create({
        data: {
          email: email
        }
      })

      return {
        success: {
          email: email
        }
      }
    } catch (error) {
      let message
      if (typeof error === "string") {
        message = error
      } else if (error instanceof Error) {
        message = error.message
      } else {
        message = "Unknown error"
      }
      return {
        failure: {
          reason: message
        }
      }
    }
  })

export const deleteOrganization = authActionClient
  .inputSchema(
    z.object({
      id: z.string(),
      confirmation: z.string()
    })
  )
  .action(async ({ parsedInput: { id, confirmation } }) => {
    // Delete organization
    try {
      const normalizedConfirmation = confirmation?.trim().toUpperCase()

      if (normalizedConfirmation !== "ELIMINAR") {
        return {
          failure: {
            reason:
              "Confirma escribiendo ELIMINAR antes de eliminar la organización"
          }
        }
      }

      const subscription = await getCurrentSubscription(id)
      if (
        subscription &&
        (subscription.status === "active" || subscription.status === "trialing")
      ) {
        return {
          failure: {
            reason:
              "No se puede eliminar una organización con una suscripción activa"
          }
        }
      } else {
        await deleteOrganizationAssetsFromR2(id)

        // Delete organization through Better Auth server API and revalidate cache
        const deleted = await auth.api.deleteOrganization({
          body: { organizationId: id },
          headers: await headers()
        })

        if (!deleted) {
          return {
            failure: {
              reason: "No se pudo eliminar la organización"
            }
          }
        }

        updateTag("organizations-list")
        updateTag("organization-current")
        updateTag("membership-current")
        updateTag("membership-current-role")
        updateTag("permissions-all")
        updateTag("subscription-current")
        if (id) {
          updateTag(`organization-${id}`)
          updateTag(`organization-${id}-members`)
          updateTag(`organization-${id}-subscription`)
        }

        // Attempt to sign out the current session via Better Auth API so the
        // client session cookie is cleared after the organization is deleted.
        try {
          // Call signOut directly per docs. Best-effort: log and continue on error.
          await auth.api.signOut({ headers: await headers() })
        } catch (err) {
          console.warn("Failed to sign out after organization deletion:", err)
          Sentry.captureException(err, {
            tags: { section: "organization-mutations", operation: "signOut" },
            extra: { organizationId: id }
          })
        }

        return {
          success: true
        }
      }
    } catch (error) {
      let message
      if (typeof error === "string") {
        message = error
      } else if (error instanceof Error) {
        message = error.message
      }
      return {
        failure: {
          reason: message
        }
      }
    }
  })
