"use client"

import * as React from "react"
import { Calendar as CalendarIcon } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover"
import {
  formatSalesClosingDateLabel,
  formatSalesClosingDateValue,
  getSalesClosingDateValue,
  parseSalesClosingDateValue,
  resolveSalesClosingDateValue
} from "@/lib/sales-closing-date"
import { cn } from "@/lib/utils"

export function SalesClosingDateFilter({
  className,
  label = "Fecha",
  selectedDateValue,
  todayDateValue
}: {
  className?: string
  label?: string
  selectedDateValue: string
  todayDateValue?: string
}) {
  const queryState = React.useMemo(
    () =>
      parseAsString.withDefault(selectedDateValue).withOptions({
        shallow: false,
        scroll: false
      }),
    [selectedDateValue]
  )
  const [dateValue, setDateValue] = useQueryState("date", queryState)

  const resolvedDateValue = React.useMemo(
    () => resolveSalesClosingDateValue(dateValue, selectedDateValue),
    [dateValue, selectedDateValue]
  )

  const selectedDate = React.useMemo(
    () => parseSalesClosingDateValue(resolvedDateValue),
    [resolvedDateValue]
  )

  const [open, setOpen] = React.useState(false)
  const resolvedTodayValue = todayDateValue ?? getSalesClosingDateValue()
  const maxSelectableDate = open
    ? getSalesClosingDateValue()
    : resolvedTodayValue
  const isViewingPastDate = resolvedDateValue < resolvedTodayValue

  React.useEffect(() => {
    if (dateValue !== resolvedDateValue) {
      void setDateValue(resolvedDateValue)
    }
  }, [dateValue, resolvedDateValue, setDateValue])

  return (
    <div className={cn("flex w-full items-center gap-2 sm:w-auto", className)}>
      {isViewingPastDate && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            void setDateValue(resolvedTodayValue)
            setOpen(false)
          }}
        >
          Hoy
        </Button>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            data-empty={!selectedDate}
            aria-label={label}
            className="data-[empty=true]:text-muted-foreground min-w-0 flex-1
              justify-start text-left font-normal sm:w-44 sm:flex-none"
          >
            <CalendarIcon data-icon="inline-start" />
            <span className="truncate">
              {selectedDate
                ? formatSalesClosingDateLabel(resolvedDateValue)
                : "Seleccionar fecha"}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            className="rounded-lg"
            selected={selectedDate ?? undefined}
            defaultMonth={selectedDate ?? new Date()}
            disabled={date =>
              formatSalesClosingDateValue(date) > maxSelectableDate
            }
            onSelect={date => {
              if (!date) return

              const nextValue = formatSalesClosingDateValue(date)
              void setDateValue(nextValue)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}
