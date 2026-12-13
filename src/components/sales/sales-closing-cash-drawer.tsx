"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Lock,
  LockOpen,
  Wallet
} from "lucide-react"
import { useAction } from "next-safe-action/hooks"
import { useRouter } from "next/navigation"
import { odometer } from "torph/plugins/odometer"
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible"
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

const cashQuantityPlugins = [odometer()]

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
  const [isOpen, setIsOpen] = useState(true)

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
    countedCashInput.trim() === "" ||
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

  const differenceText =
    !hasCountedCashValue || hasInvalidAmounts
      ? formatPrice(0, currency)
      : `${discrepancy > 0 ? "+" : ""}${formatPrice(discrepancy, currency)}`

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} asChild>
      <section
        className="border-border bg-card overflow-hidden rounded-lg border"
      >
        <div
          className={cn(
            `flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center
            sm:justify-between sm:px-6`,
            (isOpen || cashChangedSinceClose) && "border-border border-b"
          )}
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
              Compara el efectivo físico en caja contra lo cobrado hoy.
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {isClosed && (
              <AlertDialog
                open={reopenDialogOpen}
                onOpenChange={setReopenDialogOpen}
              >
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">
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

            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={
                  isOpen ? "Ocultar corte de caja" : "Mostrar corte de caja"
                }
                className="text-muted-foreground hover:text-foreground gap-1.5"
              >
                <span>{isOpen ? "Ocultar" : "Mostrar"}</span>
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        {cashChangedSinceClose && (
          <div
            role="status"
            className={cn(
              `flex items-start gap-2.5 bg-amber-50 px-4 py-3 text-sm
              text-amber-900 sm:px-6 dark:bg-amber-950/30 dark:text-amber-200`,
              isOpen && "border-b border-amber-500/30"
            )}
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
              después de cerrar. Reabre el cierre para actualizar el arqueo.
            </p>
          </div>
        )}

        <CollapsibleContent>
          {isClosed ? (
            <div
              className="divide-border grid divide-y lg:grid-cols-12 lg:divide-x
                lg:divide-y-0"
            >
              <div className="space-y-5 p-4 sm:p-6 lg:col-span-7">
                <dl className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">Fondo inicial</dt>
                    <dd className="font-medium tabular-nums">
                      <TextMorph plugins={cashQuantityPlugins} duration={260}>
                        {formatPrice(activeOpeningFloat, currency)}
                      </TextMorph>
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">
                      + Efectivo cobrado hoy
                    </dt>
                    <dd className="font-medium tabular-nums">
                      <TextMorph plugins={cashQuantityPlugins} duration={260}>
                        {formatPrice(activeCashCollected, currency)}
                      </TextMorph>
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-muted-foreground">
                      − Retiros de efectivo
                    </dt>
                    <dd className="font-medium tabular-nums">
                      <TextMorph plugins={cashQuantityPlugins} duration={260}>
                        {formatPrice(activeCashPayouts, currency)}
                      </TextMorph>
                    </dd>
                  </div>
                  <div
                    className="border-border flex items-baseline justify-between
                      gap-4 border-t pt-3"
                  >
                    <dt className="font-medium">Efectivo esperado</dt>
                    <dd className="text-base font-semibold tabular-nums">
                      <TextMorph plugins={cashQuantityPlugins} duration={260}>
                        {formatPrice(expectedCash, currency)}
                      </TextMorph>
                    </dd>
                  </div>
                </dl>

                {cashClosing.notes && (
                  <div className="border-border space-y-1 border-t pt-4">
                    <p className="text-muted-foreground text-xs font-medium">
                      Notas de conciliación
                    </p>
                    <p className="text-sm whitespace-pre-wrap">
                      {cashClosing.notes}
                    </p>
                  </div>
                )}
              </div>

              <div
                className="bg-muted/20 flex flex-col justify-between gap-5 p-4
                  sm:p-6 lg:col-span-5"
              >
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs font-medium">
                    Efectivo contado
                  </p>
                  <p className="text-xl font-semibold tabular-nums">
                    <TextMorph plugins={cashQuantityPlugins} duration={260}>
                      {formatPrice(activeCountedCash, currency)}
                    </TextMorph>
                  </p>
                </div>

                <div className="border-border space-y-1.5 border-t pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-muted-foreground text-xs font-medium">
                      Diferencia
                    </p>
                    <Badge variant={discrepancyBadgeVariant}>
                      {discrepancyStatus.label}
                    </Badge>
                  </div>
                  <p
                    className={cn(
                      "text-2xl font-semibold tabular-nums",
                      discrepancyStatus.kind === "BALANCED"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : discrepancyStatus.kind === "SHORT"
                          ? "text-rose-700 dark:text-rose-400"
                          : "text-sky-700 dark:text-sky-400"
                    )}
                  >
                    <TextMorph plugins={cashQuantityPlugins} duration={260}>
                      {`${discrepancy > 0 ? "+" : ""}${formatPrice(discrepancy, currency)}`}
                    </TextMorph>
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {discrepancyStatus.kind === "BALANCED"
                      ? "Caja cuadrada sin diferencia."
                      : discrepancyStatus.kind === "SHORT"
                        ? "Falta efectivo frente a lo esperado."
                        : "Sobra efectivo frente a lo esperado."}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="divide-border grid divide-y lg:grid-cols-12 lg:divide-x
                lg:divide-y-0"
            >
              <div className="space-y-5 p-4 sm:p-6 lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-2">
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
                      onChange={event =>
                        setOpeningFloatInput(event.target.value)
                      }
                      disabled={isSaving}
                      className="tabular-nums"
                    />
                    <FieldDescription>Cambio al abrir caja.</FieldDescription>
                  </Field>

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
                      onChange={event =>
                        setCashPayoutsInput(event.target.value)
                      }
                      disabled={isSaving}
                      className="tabular-nums"
                    />
                    <FieldDescription>
                      Salidas o pagos a proveedores.
                    </FieldDescription>
                  </Field>
                </div>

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
                    className="font-semibold tabular-nums"
                  />
                  <FieldDescription>
                    Total de billetes y monedas en caja.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="closing-notes">
                    Notas (opcional)
                  </FieldLabel>
                  <Textarea
                    id="closing-notes"
                    rows={2}
                    maxLength={500}
                    placeholder="Ej. Retiro de $300 para hielo o aclaración de diferencia"
                    value={notesInput}
                    onChange={event => setNotesInput(event.target.value)}
                    disabled={isSaving}
                  />
                </Field>
              </div>

              <div
                className="bg-muted/20 flex flex-col justify-between gap-6 p-4
                  sm:p-6 lg:col-span-5"
              >
                <div className="space-y-4">
                  <p className="text-sm font-medium">Resumen del arqueo</p>

                  <dl className="space-y-2.5 text-sm">
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">Fondo inicial</dt>
                      <dd className="tabular-nums">
                        <TextMorph plugins={cashQuantityPlugins} duration={260}>
                          {formatPrice(activeOpeningFloat, currency)}
                        </TextMorph>
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">
                        + Efectivo cobrado hoy
                      </dt>
                      <dd className="tabular-nums">
                        <TextMorph plugins={cashQuantityPlugins} duration={260}>
                          {formatPrice(activeCashCollected, currency)}
                        </TextMorph>
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">
                        − Retiros de efectivo
                      </dt>
                      <dd className="tabular-nums">
                        <TextMorph plugins={cashQuantityPlugins} duration={260}>
                          {formatPrice(activeCashPayouts, currency)}
                        </TextMorph>
                      </dd>
                    </div>
                    <div
                      className="border-border flex items-baseline
                        justify-between gap-4 border-t pt-2.5"
                    >
                      <dt className="font-medium">Efectivo esperado</dt>
                      <dd className="font-semibold tabular-nums">
                        <TextMorph plugins={cashQuantityPlugins} duration={260}>
                          {formatPrice(expectedCash, currency)}
                        </TextMorph>
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="text-muted-foreground">
                        Efectivo contado
                      </dt>
                      <dd className="font-medium tabular-nums">
                        <TextMorph plugins={cashQuantityPlugins} duration={260}>
                          {hasCountedCashValue && !hasInvalidAmounts
                            ? formatPrice(activeCountedCash, currency)
                            : "—"}
                        </TextMorph>
                      </dd>
                    </div>
                  </dl>

                  <div className="border-border space-y-1.5 border-t pt-4">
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
                        "text-2xl font-semibold tabular-nums",
                        !hasCountedCashValue || hasInvalidAmounts
                          ? "text-muted-foreground"
                          : discrepancyStatus.kind === "BALANCED"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : discrepancyStatus.kind === "SHORT"
                              ? "text-rose-700 dark:text-rose-400"
                              : "text-sky-700 dark:text-sky-400"
                      )}
                    >
                      <TextMorph plugins={cashQuantityPlugins} duration={260}>
                        {differenceText}
                      </TextMorph>
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {!hasCountedCashValue
                        ? "Ingresa el efectivo contado para calcular."
                        : discrepancyStatus.kind === "BALANCED"
                          ? "Caja cuadrada sin diferencia."
                          : discrepancyStatus.kind === "SHORT"
                            ? "Falta efectivo frente a lo esperado."
                            : "Sobra efectivo frente a lo esperado."}
                    </p>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSaving || hasInvalidAmounts}
                  className="w-full"
                >
                  <CheckCircle2 data-icon="inline-start" />
                  <TextMorph>
                    {isSaving
                      ? "Confirmando cierre..."
                      : "Confirmar cierre del día"}
                  </TextMorph>
                </Button>
              </div>
            </form>
          )}
        </CollapsibleContent>
      </section>
    </Collapsible>
  )
}
