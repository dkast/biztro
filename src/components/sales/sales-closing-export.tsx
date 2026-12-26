"use client"

import { useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"
import { Check, Copy, Download } from "lucide-react"
import Papa from "papaparse"
import { TextMorph } from "torph/react"

import { Button } from "@/components/ui/button"
import {
  buildClosingCsvRows,
  buildClosingTextSummary,
  closingCsvFields
} from "@/lib/sales-closing-export"
import type { SalesClosingData } from "@/lib/types/sales"
import { cn } from "@/lib/utils"

function downloadCsv(data: SalesClosingData) {
  const rows = buildClosingCsvRows(data)
  const csv = Papa.unparse(rows, {
    columns: closingCsvFields,
    escapeFormulae: true
  })
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `cierre-ventas-${data.selectedDateValue}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}

export function SalesClosingExportButton({
  className,
  data,
  organizationName
}: {
  className?: string
  data: SalesClosingData
  organizationName?: string
}) {
  const [isCopied, setIsCopied] = useState(false)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const handleCopySummary = async () => {
    const summary = buildClosingTextSummary(data, organizationName)
    try {
      await navigator.clipboard.writeText(summary)
      setIsCopied(true)
      toast.success("Resumen copiado para compartir")
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
      resetTimerRef.current = window.setTimeout(() => {
        setIsCopied(false)
      }, 2000)
    } catch {
      toast.error("No se pudo copiar el resumen al portapapeles")
    }
  }

  const handleExportCsv = () => {
    downloadCsv(data)
    toast.success("Archivo CSV descargado")
  }

  return (
    <div className={cn("flex w-full gap-2 sm:w-auto", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="flex-1 sm:flex-none"
        onClick={handleCopySummary}
      >
        {isCopied ? (
          <Check data-icon="inline-start" />
        ) : (
          <Copy data-icon="inline-start" />
        )}
        <TextMorph>{isCopied ? "Copiado" : "Copiar resumen"}</TextMorph>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="flex-1 sm:flex-none"
        onClick={handleExportCsv}
      >
        <Download data-icon="inline-start" />
        Exportar CSV
      </Button>
    </div>
  )
}
