"use client"

import { RefreshCw } from "lucide-react"
import { blur } from "torph/plugins/blur"
import { roll } from "torph/plugins/roll"
import { TextMorph } from "torph/react"

import type { LiveConnectionState } from "@/components/orders/use-live-refresh"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const statusMorphPlugins = [blur(), roll()] as const

function formatAge(ageMs: number) {
  const seconds = Math.floor(ageMs / 1000)
  if (seconds < 60) return `hace ${Math.max(seconds, 1)} s`

  const minutes = Math.floor(seconds / 60)
  return minutes < 60
    ? `hace ${minutes} min`
    : `hace ${Math.floor(minutes / 60)} h`
}

const stateCopy = {
  live: "En vivo",
  syncing: "Actualizando",
  connecting: "Conectando",
  stale: "Sin actualizar",
  offline: "Sin conexión"
} as const satisfies Record<LiveConnectionState, string>

export function LiveStatus({
  state,
  ageMs,
  onRetry
}: {
  state: LiveConnectionState
  ageMs: number
  onRetry: () => void
}) {
  const isHealthy = state === "live" || state === "syncing"
  const isDegraded = state === "stale" || state === "offline"

  return (
    <div className="flex items-center gap-2">
      <p
        role="status"
        aria-live="polite"
        className={cn(
          `flex items-center gap-2 text-sm font-medium whitespace-nowrap
          transition-colors duration-200 ease-out`,
          isDegraded ? "text-foreground" : "text-muted-foreground"
        )}
      >
        <span
          aria-hidden
          className={cn(
            `size-2.5 shrink-0 rounded-full transition-colors duration-200
            ease-out`,
            isHealthy && "bg-emerald-500",
            (state === "stale" || state === "connecting") && "bg-amber-500",
            state === "offline" && "bg-rose-500"
          )}
        />
        <span className="inline-flex items-baseline">
          <span className="inline-grid">
            <span
              aria-hidden
              className="invisible col-start-1 row-start-1 whitespace-nowrap"
            >
              {stateCopy.syncing}
            </span>
            <TextMorph
              as="span"
              plugins={statusMorphPlugins}
              // duration={200}
              // ease="cubic-bezier(0.23, 1, 0.32, 1)"
              className="col-start-1 row-start-1 whitespace-nowrap"
            >
              {stateCopy[state]}
            </TextMorph>
          </span>
          {(state === "connecting" || state === "syncing") && (
            <span className="sr-only">
              . Las acciones estarán disponibles al sincronizar los datos.
            </span>
          )}
          {isDegraded && (
            <span className="text-muted-foreground font-normal">
              {" "}
              · datos de {formatAge(ageMs)}
            </span>
          )}
        </span>
      </p>
      {state === "stale" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-10"
          onClick={onRetry}
        >
          <RefreshCw data-icon="inline-start" />
          Reintentar
        </Button>
      )}
    </div>
  )
}
