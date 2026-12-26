"use client"

import {
  ArrowRight,
  CheckCircle2,
  Crown,
  LockKeyhole,
  Settings
} from "lucide-react"
import Link from "next/link"

import { useProGuard } from "@/components/dashboard/upgrade-dialog"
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
import { cn } from "@/lib/utils"

type SalesFeatureActivationCardProps = {
  title: string
  description: string
  highlights?: string[]
  settingsHref?: string
  ctaLabel?: string
  isPro: boolean
  canManageSettings: boolean
  compact?: boolean
  className?: string
}

export function SalesFeatureActivationCard({
  title,
  description,
  highlights,
  settingsHref = "/dashboard/settings/sales?section=operations",
  ctaLabel = "Activar en Configuración",
  isPro,
  canManageSettings,
  compact = false,
  className
}: SalesFeatureActivationCardProps) {
  const { openDialog, dialog } = useProGuard(isPro)

  if (compact) {
    return (
      <>
        <Card className={cn("border-dashed", className)}>
          <CardContent
            className="flex flex-col items-start justify-between gap-4 py-4
              sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium">{title}</p>
                {!isPro && (
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Crown className="size-3" />
                    Pro
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-xs">{description}</p>
            </div>

            {!isPro ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={openDialog}
              >
                <Crown data-icon="inline-start" />
                Actualizar a Pro
              </Button>
            ) : canManageSettings ? (
              <Button variant="outline" size="sm" className="shrink-0" asChild>
                <Link href={settingsHref}>
                  <Settings data-icon="inline-start" />
                  {ctaLabel}
                </Link>
              </Button>
            ) : (
              <Badge
                variant="outline"
                className="shrink-0 gap-1.5 py-1 text-xs"
              >
                <LockKeyhole className="size-3" />
                Requiere propietario
              </Badge>
            )}
          </CardContent>
        </Card>
        {dialog}
      </>
    )
  }

  return (
    <>
      <Card className={cn("mx-auto w-full max-w-xl", className)}>
        <CardHeader className="gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Módulo desactivado</Badge>
            {!isPro && (
              <Badge variant="secondary" className="gap-1">
                <Crown className="size-3" />
                Plan Pro
              </Badge>
            )}
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        {highlights && highlights.length > 0 && (
          <CardContent>
            <ul className="space-y-2.5 text-sm">
              {highlights.map(item => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="text-muted-foreground mt-0.5 size-4 shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}

        <CardFooter
          className="flex flex-wrap items-center justify-between gap-3 border-t
            pt-6"
        >
          {!isPro ? (
            <>
              <p className="text-muted-foreground text-xs">
                Disponible en el plan Pro. Actívalo cuando tu operación lo
                necesite.
              </p>
              <Button type="button" onClick={openDialog}>
                <Crown data-icon="inline-start" />
                Actualizar a Pro
              </Button>
            </>
          ) : canManageSettings ? (
            <>
              <p className="text-muted-foreground text-xs">
                Puedes activar o desactivar este módulo en cualquier momento.
              </p>
              <Button asChild>
                <Link href={settingsHref}>
                  {ctaLabel}
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
            </>
          ) : (
            <p className="text-muted-foreground flex items-center gap-2 text-xs">
              <LockKeyhole className="size-3.5 shrink-0" />
              Pide al propietario del negocio que active este módulo en
              Configuración &gt; Ventas y operación.
            </p>
          )}
        </CardFooter>
      </Card>
      {dialog}
    </>
  )
}
