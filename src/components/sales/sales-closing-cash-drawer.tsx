"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  LockOpen,
  Wallet
} from "lucide-react"
import { useAction } from "next-safe-action/hooks"
import { useRouter } from "next/navigation"
import { TextMorph } from "torph/react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  reopenDailySalesClosing,
  saveDailySalesClosing
} from "@/server/actions/sales/mutations"
import { formatPrice, type Currency } from "@/lib/currency"
import {
  calculateCashDiscrepancy,
  calculateExpectedCash,
  getCashDiscrepancyStatus
} from "@/lib/sales-closing-cash"
import { salesReportingTimeZone } from "@/lib/sales-reporting-date"
import type { SalesClosingCashRecord } from "@/lib/types/sales"
import { cn } from "@/lib/utils"

const closedTimeFormatter = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: salesReportingTimeZone
})

function formatClosedAtTime(iso: string | null) {
  if (!iso) return null
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : closedTimeFormatter.format(date)
}

function parseAmountInput(value: string) {
  const normalized = value.replace(",", ".").trim()
  if (!normalized) return 0
  const parsed = Number(normalized)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : Number.NaN
}

function formatInputInitialValue(value: number | undefined) {
  if (value === undefined || value === 0) return ""
  return String(value)
}

export function SalesClosingCashDrawer({
  closingDate,
  currency,
  recordedCashCollected,
  cashClosing
}: {
  closingDate: string
  currency: Currency
  recordedCashCollected: number
  cashClosing: SalesClosingCashRecord | null
}) {
  const router = useRouter()
  const isClosed = cashClosing?.status === "CLOSED"

  const [openingFloatInput, setOpeningFloatInput] = useState(() =>
    formatInputInitialValue(cashClosing?.openingFloat)
  )
  const [cashPayoutsInput, setCashPayoutsInput] = useState(() =>
    formatInputInitialValue(cashClosing?.cashPayouts)
  )
  const [countedCashInput, setCountedCashInput] = useState(() =>
    cashClosing ? String(cashClosing.countedCash) : ""
  )
  const [notesInput, setNotesInput] = useState(() => cashClosing?.notes ?? "")
  const [reopenDialogOpen, setReopenDialogOpen] = useState(false)

  const {
    execute: executeSave,
    isPending: isSaving,
    reset: resetSave
  } = useAction(saveDailySalesClosing, {
    onSuccess: ({ data }) => {
      if (data?.failure?.reason) {
        toast.error(data.failure.reason)
        resetSave()
        return
      }

      if (data?.success) {
        toast.success("Corte de caja confirmado")
        router.refresh()
      }

      resetSave()
    },
    onError: () => {
      toast.error("No se pudo confirmar el cierre del día")
      resetSave()
    }
  })

  const {
    execute: executeReopen,
    isPending: isReopening,
    reset: resetReopen
  } = useAction(reopenDailySalesClosing, {
    onSuccess: ({ data }) => {
      if (data?.failure?.reason) {
        toast.error(data.failure.reason)
        resetReopen()
        return
      }

      if (data?.success) {
        toast.success("Cierre reabierto para edición")
        setReopenDialogOpen(false)
        router.refresh()
      }

      resetReopen()
    },
    onError: () => {
      toast.error("No se pudo reabrir el cierre")
      resetReopen()
    }
  })

  const parsedOpeningFloat = parseAmountInput(openingFloatInput)
  const parsedCashPayouts = parseAmountInput(cashPayoutsInput)
  const parsedCountedCash = parseAmountInput(countedCashInput)

  const hasInvalidAmounts =
    Number.isNaN(parsedOpeningFloat) ||
    Number.isNaN(parsedCashPayouts) ||
    Number.isNaN(parsedCountedCash)

  const activeOpeningFloat = isClosed
    ? cashClosing.openingFloat
    : Number.isNaN(parsedOpeningFloat)
      ? 0
      : parsedOpeningFloat
  const activeCashCollected = isClosed
    ? cashClosing.recordedCashCollected
    : recordedCashCollected
  const activeCashPayouts = isClosed
    ? cashClosing.cashPayouts
    : Number.isNaN(parsedCashPayouts)
      ? 0
      : parsedCashPayouts
  const expectedCash = isClosed
    ? cashClosing.expectedCash
    : calculateExpectedCash({
        openingFloat: activeOpeningFloat,
        recordedCashCollected: activeCashCollected,
        cashPayouts: activeCashPayouts
      })

  const hasCountedCashValue = isClosed || countedCashInput.trim() !== ""
  const activeCountedCash = isClosed
    ? cashClosing.countedCash
    : Number.isNaN(parsedCountedCash)
      ? 0
      : parsedCountedCash
  const discrepancy = isClosed
    ? cashClosing.discrepancy
    : calculateCashDiscrepancy({
        countedCash: activeCountedCash,
        expectedCash
      })
  const discrepancyStatus = getCashDiscrepancyStatus(discrepancy)

  const cashChangedSinceClose =
    isClosed &&
    Math.abs(recordedCashCollected - cashClosing.recordedCashCollected) >= 0.01

  const closedTimeLabel = formatClosedAtTime(cashClosing?.closedAt ?? null)
  const closedByLabel = cashClosing?.closedByName?.trim() || "Usuario"
  const closedBadgeText = closedTimeLabel
    ? `Cerrado · ${closedTimeLabel} por ${closedByLabel}`
    : `Cerrado por ${closedByLabel}`

  const discrepancyBadgeVariant =
    discrepancyStatus.kind === "BALANCED"
      ? "green"
      : discrepancyStatus.kind === "SHORT"
        ? "destructive"
        : "blue"

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (hasInvalidAmounts) {
      toast.error("Ingresa montos válidos mayores o iguales a cero")
      return
    }

    executeSave({
      closingDate,
      openingFloat: parsedOpeningFloat,
      cashPayouts: parsedCashPayouts,
      countedCash: parsedCountedCash,
      notes: notesInput.trim() || undefined
    })
  }

  return (
    <section className="border-border bg-card rounded-lg border p-4 sm:p-6">
      <div
        className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start
          sm:justify-between"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Wallet
              className="text-muted-foreground size-4 shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-balance">
              Corte de caja
            </h2>
            {isClosed ? (
              <Badge variant="green" className="gap-1">
                <Lock className="size-3" aria-hidden="true" />
                {closedBadgeText}
              </Badge>
            ) : (
              <Badge variant="secondary">Abierto</Badge>
            )}
          </div>
          <p className="text-muted-foreground text-sm">
            Cuadra el efectivo físico en caja contra el efectivo cobrado del
            día.
          </p>
        </div>

        {isClosed && (
          <AlertDialog
            open={reopenDialogOpen}
            onOpenChange={setReopenDialogOpen}
          >
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                <LockOpen data-icon="inline-start" />
                Reabrir cierre
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reabrir cierre del día</AlertDialogTitle>
                <AlertDialogDescription>
                  Podrás ajustar el fondo inicial, los retiros o el efectivo
                  contado y volver a confirmar el corte de caja.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isReopening}>
                  Cancelar
                </AlertDialogCancel>
                <Button
                  type="button"
                  disabled={isReopening}
                  onClick={() => executeReopen({ closingDate })}
                >
                  <TextMorph>
                    {isReopening ? "Reabriendo..." : "Reabrir cierre"}
                  </TextMorph>
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {cashChangedSinceClose && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-md border
            border-amber-500/30 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900
            dark:bg-amber-950/30 dark:text-amber-200"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-amber-600
              dark:text-amber-400"
            aria-hidden="true"
          />
          <p>
            El efectivo registrado cambió a{" "}
            <span className="font-semibold tabular-nums">
              {formatPrice(recordedCashCollected, currency)}
            </span>{" "}
            después de cerrar. Reabre el cierre si necesitas actualizar el
            arqueo.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {isClosed ? (
            <div className="border-border/80 rounded-md border px-3.5 py-3">
              <p className="text-muted-foreground text-xs font-medium">
                Fondo inicial
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {formatPrice(activeOpeningFloat, currency)}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Cambio al abrir caja
              </p>
            </div>
          ) : (
            <Field>
              <FieldLabel htmlFor="closing-opening-float">
                Fondo inicial
              </FieldLabel>
              <Input
                id="closing-opening-float"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={openingFloatInput}
                onChange={event => setOpeningFloatInput(event.target.value)}
                disabled={isSaving}
                className="tabular-nums"
              />
              <FieldDescription>Efectivo inicial en caja.</FieldDescription>
            </Field>
          )}

          <div
            className="border-border/80 bg-muted/30 rounded-md border px-3.5
              py-3"
          >
            <p className="text-muted-foreground text-xs font-medium">
              Efectivo cobrado hoy
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {formatPrice(activeCashCollected, currency)}
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">
              Ventas y abonos pagados en efectivo
            </p>
          </div>

          {isClosed ? (
            <div className="border-border/80 rounded-md border px-3.5 py-3">
              <p className="text-muted-foreground text-xs font-medium">
                Retiros de efectivo
              </p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {formatPrice(activeCashPayouts, currency)}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                Salidas o compras pagadas de caja
              </p>
            </div>
          ) : (
            <Field>
              <FieldLabel htmlFor="closing-cash-payouts">
                Retiros de efectivo
              </FieldLabel>
              <Input
                id="closing-cash-payouts"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={cashPayoutsInput}
                onChange={event => setCashPayoutsInput(event.target.value)}
                disabled={isSaving}
                className="tabular-nums"
              />
              <FieldDescription>
                Pagos a proveedores o retiros de caja.
              </FieldDescription>
            </Field>
          )}
        </div>

        <div
          className="border-border bg-muted/20 grid gap-4 rounded-lg border p-4
            sm:grid-cols-3 sm:items-start"
        >
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs font-medium">
              Efectivo esperado en caja
            </p>
            <p className="text-foreground text-xl font-semibold tabular-nums">
              {formatPrice(expectedCash, currency)}
            </p>
            <p className="text-muted-foreground text-xs">
              Fondo inicial + efectivo cobrado - retiros
            </p>
          </div>

          {isClosed ? (
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs font-medium">
                Efectivo contado
              </p>
              <p className="text-foreground text-xl font-semibold tabular-nums">
                {formatPrice(activeCountedCash, currency)}
              </p>
              <p className="text-muted-foreground text-xs">
                Conteo físico confirmado
              </p>
            </div>
          ) : (
            <Field>
              <FieldLabel htmlFor="closing-counted-cash">
                Efectivo contado
              </FieldLabel>
              <Input
                id="closing-counted-cash"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder={expectedCash.toFixed(2)}
                value={countedCashInput}
                onChange={event => setCountedCashInput(event.target.value)}
                disabled={isSaving}
                className="bg-background font-semibold tabular-nums"
              />
              <FieldDescription>
                Total de billetes y monedas en caja.
              </FieldDescription>
            </Field>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-muted-foreground text-xs font-medium">
                Diferencia
              </p>
              {hasCountedCashValue && !hasInvalidAmounts && (
                <Badge variant={discrepancyBadgeVariant}>
                  {discrepancyStatus.label}
                </Badge>
              )}
            </div>
            <p
              className={cn(
                "text-xl font-semibold tabular-nums",
                !hasCountedCashValue || hasInvalidAmounts
                  ? "text-muted-foreground"
                  : discrepancyStatus.kind === "BALANCED"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : discrepancyStatus.kind === "SHORT"
                      ? "text-rose-700 dark:text-rose-400"
                      : "text-sky-700 dark:text-sky-400"
              )}
            >
              {!hasCountedCashValue || hasInvalidAmounts
                ? formatPrice(0, currency)
                : `${discrepancy > 0 ? "+" : ""}${formatPrice(discrepancy, currency)}`}
            </p>
            <p className="text-muted-foreground text-xs">
              {!hasCountedCashValue
                ? "Ingresa el efectivo contado para calcular"
                : discrepancyStatus.kind === "BALANCED"
                  ? "Caja cuadrada sin diferencia"
                  : discrepancyStatus.kind === "SHORT"
                    ? "Falta efectivo frente a lo esperado"
                    : "Hay efectivo adicional frente a lo esperado"}
            </p>
          </div>
        </div>

        {isClosed ? (
          cashClosing.notes ? (
            <div className="border-border/80 rounded-md border px-3.5 py-2.5">
              <p className="text-muted-foreground text-xs font-medium">
                Notas de conciliación
              </p>
              <p className="mt-1 text-sm whitespace-pre-wrap">
                {cashClosing.notes}
              </p>
            </div>
          ) : null
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <Field className="flex-1">
              <FieldLabel htmlFor="closing-notes">
                Notas de conciliación (opcional)
              </FieldLabel>
              <Textarea
                id="closing-notes"
                rows={2}
                maxLength={500}
                placeholder="Ej. Retiro de $300 para compra de hielo o aclaración de diferencia"
                value={notesInput}
                onChange={event => setNotesInput(event.target.value)}
                disabled={isSaving}
              />
            </Field>

            <Button
              type="submit"
              disabled={isSaving || hasInvalidAmounts}
              className="w-full sm:w-auto"
            >
              <CheckCircle2 data-icon="inline-start" />
              <TextMorph>
                {isSaving
                  ? "Confirmando cierre..."
                  : "Confirmar cierre del día"}
              </TextMorph>
            </Button>
          </div>
        )}
      </form>
    </section>
  )
}
