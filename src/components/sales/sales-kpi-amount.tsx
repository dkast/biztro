"use client"

import { blur } from "torph/plugins/blur"
import { odometer } from "torph/plugins/odometer"
import { TextMorph } from "torph/react"

const amountPlugins = [odometer(), blur()]

export function SalesKpiAmount({
  value,
  locales,
  format,
  suffix,
  ariaLabel,
  className
}: {
  value: number
  locales: string
  format?: Intl.NumberFormatOptions
  suffix?: string
  ariaLabel: string
  className?: string
}) {
  const text = `${new Intl.NumberFormat(locales, format).format(value)}${suffix ?? ""}`

  return (
    <TextMorph
      aria-label={ariaLabel}
      className={className}
      plugins={amountPlugins}
    >
      {text}
    </TextMorph>
  )
}
