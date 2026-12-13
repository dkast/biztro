"use server"

import { updateTag } from "next/cache"

import { isProMember } from "@/server/actions/user/queries"
import { publishOrderChange } from "@/server/orders/realtime"
import {
  createOrderRecord,
  isUniqueConstraintError,
  recordSale,
  resolveCatalogItems,
  withOrderNumberRetry
} from "@/server/sales/record-sale"
import { voidSaleRecord } from "@/server/sales/void-sale"
import {
  checkSalePayments,
  mergeCartItems,
  normalizeOptionalText
} from "@/lib/orders"
import prisma from "@/lib/prisma"
import { authMemberActionClient } from "@/lib/safe-actions"
import {
  calculateCashDiscrepancy,
  calculateExpectedCash
} from "@/lib/sales-closing-cash"
import { minorToMoney } from "@/lib/sales-reporting"
import {
  getSalesReportingDate,
  parseSalesReportingDate,
  salesReportingTimeZone
} from "@/lib/sales-reporting-date"
import {
  completeSaleSchema,
  reopenDailySalesClosingSchema,
  saveDailySalesClosingSchema,
  voidReasonLabels,
  voidSaleSchema
} from "@/lib/types/sales"

export const completeSale = authMemberActionClient
  .inputSchema(completeSaleSchema)
  .action(async ({ parsedInput, ctx: { member } }) => {
    const organizationId = member.organizationId

    if (!(await isProMember())) {
      return {
        failure: {
          reason: "Registrar ventas requiere el plan Pro"
        }
      }
    }

    if (!organizationId) {
      return {
        failure: {
          reason: "No se pudo obtener la organización actual"
        }
      }
    }

    const requestId = parsedInput.requestId ?? null
    const findDuplicate = async () => {
      if (!requestId) return null

      const order = await prisma.order.findUnique({
        where: { organizationId_requestId: { organizationId, requestId } },
        select: {
          number: true,
          sale: { select: { id: true, orderType: true, total: true } },
          items: { select: { quantity: true } }
        }
      })

      if (!order?.sale) return null

      return {
        success: {
          id: order.sale.id,
          orderType: order.sale.orderType,
          total: order.sale.total,
          itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
          orderNumber: order.number
        }
      }
    }

    const duplicate = await findDuplicate()
    if (duplicate) return duplicate

    const resolved = await resolveCatalogItems(
      prisma,
      organizationId,
      mergeCartItems(parsedInput.items)
    )

    if ("failure" in resolved) {
      return { failure: { reason: resolved.failure } }
    }

    const paymentCheck = checkSalePayments({
      total: resolved.total,
      payments: parsedInput.payments,
      customerId: parsedInput.customerId,
      acceptsCredit: parsedInput.acceptsCredit
    })

    if ("failure" in paymentCheck) {
      return { failure: { reason: paymentCheck.failure } }
    }

    const itemCount = resolved.items.reduce(
      (sum, item) => sum + item.quantity,
      0
    )

    let saleResult
    try {
      saleResult = await withOrderNumberRetry(() =>
        prisma.$transaction(async tx => {
          const organization = await tx.organization.findUnique({
            where: { id: organizationId },
            select: {
              paymentTiming: true,
              salesEnabled: true,
              kdsEnabled: true
            }
          })

          if (!organization?.salesEnabled) {
            return {
              failure:
                "El registro de ventas está desactivado. Actívalo en Configuración > Ventas y operación." as const
            }
          }

          if (organization.paymentTiming === "PAY_ON_DELIVERY") {
            return {
              failure:
                "Este negocio ahora cobra al entregar. Recarga el punto de venta para enviar la orden a cocina." as const
            }
          }

          const sale = await recordSale(tx, {
            organizationId,
            userId: member.user.id,
            orderType: parsedInput.orderType,
            currency: resolved.currency,
            total: resolved.total,
            items: resolved.items,
            customerId: parsedInput.customerId,
            payments: parsedInput.payments,
            balanceMinor: paymentCheck.balanceMinor
          })

          if ("failure" in sale) return { failure: sale.failure }

          const order = await createOrderRecord(tx, {
            organizationId,
            userId: member.user.id,
            paymentTiming: "PAY_FIRST",
            orderType: parsedInput.orderType,
            currency: resolved.currency,
            total: resolved.total,
            items: resolved.items,
            label: normalizeOptionalText(parsedInput.label),
            notes: normalizeOptionalText(parsedInput.notes),
            requestId,
            saleId: sale.success.id,
            routedToKitchen: organization.kdsEnabled
          })

          return { success: { ...sale.success, orderNumber: order.number } }
        })
      )
    } catch (error) {
      if (isUniqueConstraintError(error, "requestId")) {
        const existing = await findDuplicate()
        if (existing) return existing
      }
      throw error
    }

    if ("failure" in saleResult) {
      return {
        failure: {
          reason: saleResult.failure
        }
      }
    }

    updateTag(`sales-${organizationId}`)
    updateTag(`receivables-${organizationId}`)
    updateTag(`customers-${organizationId}`)
    updateTag(`orders-${organizationId}`)
    if (parsedInput.customerId) updateTag(`customer-${parsedInput.customerId}`)
    await publishOrderChange(organizationId, "created")

    return {
      success: {
        id: saleResult.success.id,
        orderType: saleResult.success.orderType,
        total: saleResult.success.total,
        itemCount,
        orderNumber: saleResult.success.orderNumber
      }
    }
  })

export const voidSale = authMemberActionClient
  .inputSchema(voidSaleSchema)
  .action(async ({ parsedInput, ctx: { member } }) => {
    const organizationId = member.organizationId

    if (!organizationId) {
      return {
        failure: {
          reason: "No se pudo obtener la organización actual"
        }
      }
    }

    const voidReason =
      parsedInput.reason === "OTHER"
        ? parsedInput.reasonDetail!.trim()
        : voidReasonLabels[parsedInput.reason]

    const result = await prisma.$transaction(tx =>
      voidSaleRecord(tx, {
        organizationId,
        saleId: parsedInput.saleId,
        userId: member.user.id,
        reason: voidReason,
        voidedAt: new Date(),
        waitForKitchen: true
      })
    )

    if (result.blocked) {
      return {
        failure: {
          reason:
            "Anula primero los pagos activos compartidos con otras ventas antes de anularla"
        }
      }
    }

    if (result.count !== 1) {
      return {
        failure: {
          reason: result.cancellationPending
            ? "La cancelación ya está pendiente de confirmación de cocina"
            : "La venta no existe, no pertenece a esta organización o ya fue anulada"
        }
      }
    }

    updateTag(`sales-${organizationId}`)
    updateTag(`sale-${parsedInput.saleId}`)
    updateTag(`orders-${organizationId}`)
    updateTag(`receivables-${organizationId}`)
    await publishOrderChange(organizationId, "cancellation")

    return {
      success: {
        id: parsedInput.saleId,
        cancellationPending: result.cancellationPending
      }
    }
  })

async function resolveClosingCurrency(organizationId: string) {
  const latestSale = await prisma.sale.findFirst({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    select: { currency: true }
  })

  if (latestSale?.currency) return latestSale.currency

  const location = await prisma.location.findFirst({
    where: { organizationId },
    orderBy: { createdAt: "asc" },
    select: { currency: true }
  })

  return location?.currency ?? "MXN"
}

export const saveDailySalesClosing = authMemberActionClient
  .inputSchema(saveDailySalesClosingSchema)
  .action(async ({ parsedInput, ctx: { member } }) => {
    const organizationId = member.organizationId

    if (!organizationId) {
      return {
        failure: {
          reason: "No se pudo obtener la organización actual"
        }
      }
    }

    if (!(await isProMember())) {
      const existingClosing = await prisma.dailySalesClosing.findUnique({
        where: {
          organizationId_closingDate: {
            organizationId,
            closingDate: parsedInput.closingDate
          }
        },
        select: { id: true }
      })
      if (!existingClosing) {
        return {
          failure: {
            reason: "El corte de caja requiere el plan Pro"
          }
        }
      }
    }

    const closingDate = parseSalesReportingDate(parsedInput.closingDate)
    const today = getSalesReportingDate()

    if (!closingDate || closingDate.compare(today) > 0) {
      return {
        failure: {
          reason: "No puedes cerrar una fecha futura o inválida"
        }
      }
    }

    const closingDateValue = closingDate.toString()

    const [organization, existingClosing] = await Promise.all([
      prisma.organization.findUnique({
        where: { id: organizationId },
        select: { cashRegisterEnabled: true }
      }),
      prisma.dailySalesClosing.findUnique({
        where: {
          organizationId_closingDate: {
            organizationId,
            closingDate: closingDateValue
          }
        },
        select: { id: true, currency: true, status: true }
      })
    ])

    if (!organization?.cashRegisterEnabled && !existingClosing) {
      return {
        failure: {
          reason:
            "El corte de caja está desactivado. Actívalo en Configuración > Ventas y operación."
        }
      }
    }
    if (existingClosing?.status === "CLOSED") {
      return {
        failure: {
          reason: "El corte ya fue cerrado. Reábrelo antes de guardar cambios."
        }
      }
    }

    const dayStart = closingDate.toDate(salesReportingTimeZone)
    const nextDayStart = closingDate
      .add({ days: 1 })
      .toDate(salesReportingTimeZone)

    const currency =
      existingClosing?.currency ?? (await resolveClosingCurrency(organizationId))
    const cashPaymentAggregate = await prisma.payment.aggregate({
      where: {
        organizationId,
        currency,
        method: "CASH",
        status: "ACTIVE",
        createdAt: {
          gte: dayStart,
          lt: nextDayStart
        }
      },
      _sum: {
        amountMinor: true
      }
    })

    const recordedCashCollected = minorToMoney(
      cashPaymentAggregate._sum.amountMinor ?? 0
    )
    const expectedCash = calculateExpectedCash({
      openingFloat: parsedInput.openingFloat,
      recordedCashCollected,
      cashPayouts: parsedInput.cashPayouts
    })
    const discrepancy = calculateCashDiscrepancy({
      countedCash: parsedInput.countedCash,
      expectedCash
    })
    const closedAt = new Date()
    const notes = normalizeOptionalText(parsedInput.notes)
    const closingData = {
      currency,
      openingFloat: parsedInput.openingFloat,
      recordedCashCollected,
      cashPayouts: parsedInput.cashPayouts,
      expectedCash,
      countedCash: parsedInput.countedCash,
      discrepancy,
      notes,
      status: "CLOSED" as const,
      closedAt,
      closedByUserId: member.user.id,
      closedByName: member.user.name
    }

    if (existingClosing) {
      const updated = await prisma.dailySalesClosing.updateMany({
        where: { id: existingClosing.id, status: "OPEN" },
        data: closingData
      })
      if (updated.count === 0) {
        return {
          failure: {
            reason: "El corte ya fue cerrado. Reábrelo antes de guardar cambios."
          }
        }
      }
    }
    const saved = existingClosing
      ? {
          id: existingClosing.id,
          closingDate: closingDateValue,
          expectedCash,
          discrepancy,
          status: "CLOSED" as const,
          closedAt,
          closedByName: member.user.name
        }
      : await prisma.dailySalesClosing.create({
          data: {
            organizationId,
            closingDate: closingDateValue,
            ...closingData
          },
          select: {
            id: true,
            closingDate: true,
            expectedCash: true,
            discrepancy: true,
            status: true,
            closedAt: true,
            closedByName: true
          }
        })

    updateTag(`sales-${organizationId}`)

    return {
      success: {
        ...saved,
        closedAt: saved.closedAt?.toISOString() ?? null
      }
    }
  })

export const reopenDailySalesClosing = authMemberActionClient
  .inputSchema(reopenDailySalesClosingSchema)
  .action(async ({ parsedInput, ctx: { member } }) => {
    const organizationId = member.organizationId

    if (!organizationId) {
      return {
        failure: {
          reason: "No se pudo obtener la organización actual"
        }
      }
    }

    const existing = await prisma.dailySalesClosing.findUnique({
      where: {
        organizationId_closingDate: {
          organizationId,
          closingDate: parsedInput.closingDate
        }
      },
      select: { id: true }
    })

    if (!existing) {
      return {
        failure: {
          reason: "No existe un cierre guardado para esta fecha"
        }
      }
    }

    await prisma.dailySalesClosing.update({
      where: { id: existing.id },
      data: {
        status: "OPEN",
        closedAt: null,
        closedByUserId: null,
        closedByName: null
      }
    })

    updateTag(`sales-${organizationId}`)

    return {
      success: {
        closingDate: parsedInput.closingDate,
        status: "OPEN" as const
      }
    }
  })
