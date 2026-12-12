"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { Ring } from "loading-dev"
import {
  AlertCircle,
  HandCoins,
  LockKeyhole,
  SlidersHorizontal,
  WalletCards
} from "lucide-react"
import { useAction } from "next-safe-action/hooks"
import { useRouter } from "next/navigation"
import { parseAsStringLiteral, useQueryState } from "nuqs"
import { TextMorph } from "torph/react"

import { SalesProBanner } from "@/components/sales/sales-pro-banner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  saveOrganizationPaymentSettings,
  saveOrganizationSalesSettings
} from "@/server/actions/organization/mutations"
import {
  paymentTimingDescriptions,
  paymentTimingLabels,
  paymentTimingValues,
  type PaymentTiming
} from "@/lib/types/order"
import type {
  OrganizationPaymentSettings,
  OrganizationSalesAndPaymentSettings
} from "@/lib/types/payments"

const salesSettingsSections = ["operations", "payments", "credit"] as const
type SalesSettingsSection = (typeof salesSettingsSections)[number]

const paymentMethodOptions = [
  { key: "acceptsCash", label: "Efectivo" },
  { key: "acceptsCard", label: "Tarjeta" },
  { key: "acceptsTransfer", label: "Transferencia" },
  { key: "acceptsCodi", label: "CoDi" },
  { key: "acceptsVoucher", label: "Vale" }
] as const satisfies ReadonlyArray<{
  key: keyof Pick<
    OrganizationPaymentSettings,
    | "acceptsCash"
    | "acceptsCard"
    | "acceptsTransfer"
    | "acceptsCodi"
    | "acceptsVoucher"
  >
  label: string
}>

type PaymentMethodKey = (typeof paymentMethodOptions)[number]["key"]

function getAcceptedMethodCount(settings: OrganizationPaymentSettings) {
  return paymentMethodOptions.reduce(
    (count, method) => count + (settings[method.key] ? 1 : 0),
    0
  )
}

export function SalesSettingsWorkspace({
  settings,
  canEdit,
  isPro,
  activeKitchenOrders,
  pendingKitchenVoids
}: {
  settings: OrganizationSalesAndPaymentSettings
  canEdit: boolean
  isPro: boolean
  activeKitchenOrders: number
  pendingKitchenVoids: number
}) {
  const router = useRouter()
  const [section, setSection] = useQueryState(
    "section",
    parseAsStringLiteral(salesSettingsSections).withDefault("operations")
  )

  const [operationValues, setOperationValues] = useState({
    salesEnabled: settings.salesEnabled,
    kdsEnabled: settings.kdsEnabled,
    cashRegisterEnabled: settings.cashRegisterEnabled
  })
  const [paymentValues, setPaymentValues] =
    useState<OrganizationPaymentSettings>({
      acceptsCash: settings.acceptsCash,
      acceptsCard: settings.acceptsCard,
      acceptsTransfer: settings.acceptsTransfer,
      acceptsCodi: settings.acceptsCodi,
      acceptsVoucher: settings.acceptsVoucher,
      creditEnabled: settings.creditEnabled,
      paymentTiming: settings.paymentTiming
    })
  const [paymentValidationError, setPaymentValidationError] = useState<
    string | null
  >(null)

  const pendingKitchenTotal = activeKitchenOrders + pendingKitchenVoids
  const isSalesActive = settings.salesEnabled

  const {
    execute: executeSalesSave,
    status: salesSaveStatus,
    reset: resetSalesSave
  } = useAction(saveOrganizationSalesSettings, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Configuración de operación actualizada")
        router.refresh()
      } else if (data?.failure?.reason) {
        toast.error(data.failure.reason)
      }
      resetSalesSave()
    },
    onError: () => {
      toast.error("No se pudo actualizar la configuración de operación")
      resetSalesSave()
    }
  })

  const {
    execute: executePaymentSave,
    status: paymentSaveStatus,
    reset: resetPaymentSave
  } = useAction(saveOrganizationPaymentSettings, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Configuración de pagos actualizada")
        setPaymentValidationError(null)
        router.refresh()
      } else if (data?.failure?.reason) {
        toast.error(data.failure.reason)
      }
      resetPaymentSave()
    },
    onError: () => {
      toast.error("No se pudo actualizar la configuración de pagos")
      resetPaymentSave()
    }
  })

  const isSavingOperations = salesSaveStatus === "executing"
  const isSavingPayments = paymentSaveStatus === "executing"
  const acceptedMethodCount = getAcceptedMethodCount(paymentValues)

  const updateMethod = (key: PaymentMethodKey, checked: boolean) => {
    setPaymentValues(current => ({ ...current, [key]: checked }))
    setPaymentValidationError(null)
  }

  const handleOperationsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    executeSalesSave(operationValues)
  }

  const handlePaymentsSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (acceptedMethodCount === 0) {
      setPaymentValidationError("Selecciona al menos un método de pago")
      return
    }

    setPaymentValidationError(null)
    executePaymentSave(paymentValues)
  }

  return (
    <div className="mt-8 flex flex-col gap-6">
      {!isPro && <SalesProBanner />}

      {!canEdit && (
        <Alert>
          <LockKeyhole />
          <AlertTitle>Configuración de solo lectura</AlertTitle>
          <AlertDescription>
            Solo el propietario del negocio puede cambiar la operación de
            ventas, los métodos de pago y la política de crédito.
          </AlertDescription>
        </Alert>
      )}

      <Tabs
        orientation="vertical"
        value={section}
        onValueChange={value => {
          void setSection(value as SalesSettingsSection)
        }}
        className="flex gap-6 data-[orientation=vertical]:flex-col md:gap-8
          md:data-[orientation=vertical]:flex-row
          md:data-[orientation=vertical]:items-start"
      >
        <TabsList
          aria-label="Secciones de ventas y operación"
          className="bg-muted/60 w-full justify-start gap-1 overflow-x-auto p-1
            group-data-[orientation=vertical]/tabs:h-auto
            group-data-[orientation=vertical]/tabs:flex-row md:w-56 md:shrink-0
            md:overflow-visible md:bg-transparent md:p-0
            md:group-data-[orientation=vertical]/tabs:flex-col
            md:group-data-[orientation=vertical]/tabs:items-stretch"
        >
          <TabsTrigger
            value="operations"
            className="data-[state=active]:bg-muted h-9 shrink-0 justify-start
              gap-2.5 px-3 py-2 group-data-[orientation=vertical]/tabs:w-auto
              md:flex-none md:group-data-[orientation=vertical]/tabs:w-full
              md:data-[state=active]:shadow-none"
          >
            <SlidersHorizontal className="size-4" />
            <span className="truncate">Operación</span>
          </TabsTrigger>

          <TabsTrigger
            value="payments"
            className="data-[state=active]:bg-muted h-9 shrink-0 justify-start
              gap-2.5 px-3 py-2 group-data-[orientation=vertical]/tabs:w-auto
              md:flex-none md:group-data-[orientation=vertical]/tabs:w-full
              md:data-[state=active]:shadow-none"
          >
            <WalletCards className="size-4" />
            <span className="truncate">Métodos y cobro</span>
            {!isSalesActive && (
              <Badge variant="outline" className="ml-auto text-xs font-normal">
                Inactivo
              </Badge>
            )}
          </TabsTrigger>

          <TabsTrigger
            value="credit"
            className="data-[state=active]:bg-muted h-9 shrink-0 justify-start
              gap-2.5 px-3 py-2 group-data-[orientation=vertical]/tabs:w-auto
              md:flex-none md:group-data-[orientation=vertical]/tabs:w-full
              md:data-[state=active]:shadow-none"
          >
            <HandCoins className="size-4" />
            <span className="truncate">Crédito</span>
            {!isSalesActive && (
              <Badge variant="outline" className="ml-auto text-xs font-normal">
                Inactivo
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <div className="min-w-0 flex-1">
          <TabsContent value="operations" className="mt-0">
            <form onSubmit={handleOperationsSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Operación y módulos</CardTitle>
                  <CardDescription>
                    Activa solo las herramientas de ventas que utiliza tu
                    negocio. Tu historial y registros previos siempre siguen
                    disponibles.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  <FieldSet disabled={!canEdit || isSavingOperations}>
                    <FieldLabel htmlFor="sales-enabled">
                      <Field
                        orientation="horizontal"
                        className="items-center justify-between gap-6"
                      >
                        <FieldContent>
                          <FieldTitle>Registrar ventas (POS)</FieldTitle>
                          <FieldDescription>
                            Habilita el punto de venta para crear órdenes y
                            registrar cobros. Desactívalo si solo utilizas
                            Biztro para tu menú digital.
                          </FieldDescription>
                        </FieldContent>
                        <Switch
                          id="sales-enabled"
                          checked={operationValues.salesEnabled}
                          onCheckedChange={checked => {
                            setOperationValues(current => ({
                              ...current,
                              salesEnabled: checked
                            }))
                          }}
                        />
                      </Field>
                    </FieldLabel>
                  </FieldSet>

                  <Separator />

                  <FieldSet
                    disabled={
                      !canEdit ||
                      isSavingOperations ||
                      !operationValues.salesEnabled
                    }
                    className="gap-5"
                  >
                    <FieldLegend>Herramientas opcionales</FieldLegend>
                    <FieldDescription>
                      Disponibles cuando el registro de ventas está activo.
                    </FieldDescription>

                    <FieldLabel htmlFor="kds-enabled">
                      <Field
                        orientation="horizontal"
                        className="items-center justify-between gap-6"
                      >
                        <FieldContent>
                          <div className="flex flex-wrap items-center gap-2">
                            <FieldTitle>Pantalla de cocina (KDS)</FieldTitle>
                            {pendingKitchenTotal > 0 && (
                              <Badge variant="secondary" className="text-xs">
                                {pendingKitchenTotal}{" "}
                                {pendingKitchenTotal === 1
                                  ? "pendiente"
                                  : "pendientes"}
                              </Badge>
                            )}
                          </div>
                          <FieldDescription>
                            Envía comandas nuevas a cocina y requiere
                            confirmación de cocina al cancelar una venta. Cuando
                            está desactivada, las ventas no pasan por cocina y
                            las cancelaciones se aplican al instante.
                          </FieldDescription>
                          {pendingKitchenTotal > 0 &&
                            operationValues.kdsEnabled && (
                              <p className="text-muted-foreground mt-1 text-xs">
                                Completa o confirma las comandas pendientes en
                                Cocina antes de desactivar este módulo.
                              </p>
                            )}
                        </FieldContent>
                        <Switch
                          id="kds-enabled"
                          checked={operationValues.kdsEnabled}
                          onCheckedChange={checked => {
                            setOperationValues(current => ({
                              ...current,
                              kdsEnabled: checked
                            }))
                          }}
                        />
                      </Field>
                    </FieldLabel>

                    <FieldLabel htmlFor="cash-register-enabled">
                      <Field
                        orientation="horizontal"
                        className="items-center justify-between gap-6"
                      >
                        <FieldContent>
                          <FieldTitle>Corte de caja</FieldTitle>
                          <FieldDescription>
                            Agrega el arqueo de efectivo (fondo inicial,
                            retiros, efectivo contado y diferencia) al reporte
                            de cierre diario. El resumen diario de ventas sigue
                            disponible aunque esté desactivado.
                          </FieldDescription>
                        </FieldContent>
                        <Switch
                          id="cash-register-enabled"
                          checked={operationValues.cashRegisterEnabled}
                          onCheckedChange={checked => {
                            setOperationValues(current => ({
                              ...current,
                              cashRegisterEnabled: checked
                            }))
                          }}
                        />
                      </Field>
                    </FieldLabel>
                  </FieldSet>
                </CardContent>
                {canEdit && (
                  <CardFooter
                    className="flex flex-col justify-between gap-4 border-t pt-6
                      sm:flex-row"
                  >
                    <p className="text-muted-foreground text-xs">
                      Los cambios aplican a nuevas ventas y órdenes sin borrar
                      tu historial.
                    </p>
                    <Button disabled={isSavingOperations} type="submit">
                      {isSavingOperations && <Ring size={16} />}
                      <TextMorph>
                        {isSavingOperations ? "Guardando..." : "Guardar"}
                      </TextMorph>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </form>
          </TabsContent>

          <TabsContent value="payments" className="mt-0">
            <form onSubmit={handlePaymentsSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Métodos y momento de cobro</CardTitle>
                  <CardDescription>
                    Define cómo y cuándo recibe dinero tu negocio al registrar
                    ventas.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  {!isSalesActive && (
                    <Alert>
                      <AlertCircle />
                      <AlertTitle>Registro de ventas desactivado</AlertTitle>
                      <AlertDescription
                        className="flex flex-col items-start gap-3 sm:flex-row
                          sm:items-center sm:justify-between"
                      >
                        <span>
                          Activa el registro de ventas en Operación para
                          configurar métodos y momento de cobro.
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void setSection("operations")}
                        >
                          Ir a Operación
                        </Button>
                      </AlertDescription>
                    </Alert>
                  )}

                  <FieldSet
                    disabled={!canEdit || isSavingPayments || !isSalesActive}
                  >
                    <FieldLegend>Métodos de pago</FieldLegend>
                    <FieldDescription>
                      Estos métodos aparecerán al cobrar una venta o registrar
                      un abono.
                    </FieldDescription>
                    <FieldGroup className="gap-1">
                      {paymentMethodOptions.map(method => (
                        <Field
                          key={method.key}
                          orientation="horizontal"
                          className="hover:bg-muted/50 rounded-md px-3 py-2.5
                            transition-colors"
                        >
                          <Checkbox
                            id={method.key}
                            checked={paymentValues[method.key]}
                            onCheckedChange={checked =>
                              updateMethod(method.key, checked === true)
                            }
                          />
                          <FieldLabel
                            htmlFor={method.key}
                            className="cursor-pointer font-normal"
                          >
                            {method.label}
                          </FieldLabel>
                        </Field>
                      ))}
                    </FieldGroup>
                    {paymentValidationError && (
                      <p className="text-destructive mt-2 text-sm" role="alert">
                        {paymentValidationError}
                      </p>
                    )}
                    <FieldDescription className="mt-2">
                      Mantén activo al menos un método. Los métodos desactivados
                      permanecen visibles en el historial.
                    </FieldDescription>
                  </FieldSet>

                  <Separator />

                  <FieldSet
                    disabled={!canEdit || isSavingPayments || !isSalesActive}
                  >
                    <FieldLegend>Momento del cobro</FieldLegend>
                    <FieldDescription>
                      Define si las órdenes se cobran al crear la venta o cuando
                      se entregan al cliente.
                    </FieldDescription>
                    <RadioGroup
                      value={paymentValues.paymentTiming}
                      onValueChange={value =>
                        setPaymentValues(current => ({
                          ...current,
                          paymentTiming: value as PaymentTiming
                        }))
                      }
                      className="gap-2"
                    >
                      {paymentTimingValues.map(timing => (
                        <FieldLabel
                          key={timing}
                          htmlFor={`payment-timing-${timing}`}
                        >
                          <Field
                            orientation="horizontal"
                            className="items-start gap-3"
                          >
                            <RadioGroupItem
                              id={`payment-timing-${timing}`}
                              value={timing}
                              className="mt-0.5"
                            />
                            <FieldContent>
                              <FieldTitle>
                                {paymentTimingLabels[timing]}
                              </FieldTitle>
                              <FieldDescription>
                                {paymentTimingDescriptions[timing]}
                              </FieldDescription>
                            </FieldContent>
                          </Field>
                        </FieldLabel>
                      ))}
                    </RadioGroup>
                    <FieldDescription className="mt-2">
                      El cambio aplica a nuevas órdenes. Las órdenes abiertas se
                      mantienen en Por cobrar.
                    </FieldDescription>
                  </FieldSet>
                </CardContent>
                {canEdit && (
                  <CardFooter className="flex justify-end border-t pt-6">
                    <Button
                      disabled={isSavingPayments || !isSalesActive}
                      type="submit"
                    >
                      {isSavingPayments && <Ring size={16} />}
                      <TextMorph>
                        {isSavingPayments ? "Guardando..." : "Guardar"}
                      </TextMorph>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </form>
          </TabsContent>

          <TabsContent value="credit" className="mt-0">
            <form onSubmit={handlePaymentsSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Crédito y cartera</CardTitle>
                  <CardDescription>
                    Permite registrar ventas con saldo pendiente y llevar el
                    control de abonos por cliente.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-6">
                  {!isSalesActive && (
                    <Alert>
                      <AlertCircle />
                      <AlertTitle>Registro de ventas desactivado</AlertTitle>
                      <AlertDescription
                        className="flex flex-col items-start gap-3 sm:flex-row
                          sm:items-center sm:justify-between"
                      >
                        <span>
                          Activa el registro de ventas en Operación para
                          habilitar ventas a crédito.
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void setSection("operations")}
                        >
                          Ir a Operación
                        </Button>
                      </AlertDescription>
                    </Alert>
                  )}

                  <FieldSet
                    disabled={!canEdit || isSavingPayments || !isSalesActive}
                  >
                    <FieldLabel htmlFor="credit-enabled">
                      <Field
                        orientation="horizontal"
                        className="items-center justify-between gap-6"
                      >
                        <FieldContent>
                          <FieldTitle>Ventas a crédito</FieldTitle>
                          <FieldDescription>
                            El cliente será obligatorio cuando una venta quede
                            con saldo pendiente.
                          </FieldDescription>
                        </FieldContent>
                        <Switch
                          id="credit-enabled"
                          checked={paymentValues.creditEnabled}
                          onCheckedChange={checked => {
                            setPaymentValues(current => ({
                              ...current,
                              creditEnabled: checked
                            }))
                          }}
                        />
                      </Field>
                    </FieldLabel>
                  </FieldSet>
                </CardContent>
                {canEdit && (
                  <CardFooter
                    className="flex flex-col justify-between gap-4 border-t pt-6
                      sm:flex-row"
                  >
                    <p className="text-muted-foreground text-xs">
                      Desactivar crédito requiere liquidar primero cualquier
                      saldo pendiente.
                    </p>
                    <Button
                      disabled={isSavingPayments || !isSalesActive}
                      type="submit"
                    >
                      {isSavingPayments && <Ring size={16} />}
                      <TextMorph>
                        {isSavingPayments ? "Guardando..." : "Guardar"}
                      </TextMorph>
                    </Button>
                  </CardFooter>
                )}
              </Card>
            </form>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
