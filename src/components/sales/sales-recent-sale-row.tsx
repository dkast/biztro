"use client"

import { ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { TableCell, TableRow } from "@/components/ui/table"
import { formatPrice, type Currency } from "@/lib/currency"
import { salesReportingTimeZone } from "@/lib/sales-reporting-date"
import { paymentStatusLabels } from "@/lib/types/payments"
import {
  salesOrderTypeBadgeVariants,
  salesOrderTypeLabels,
  saleStatusLabels,
  type SalesRecentSale
} from "@/lib/types/sales"
import { cn } from "@/lib/utils"

function formatDateTime(value: string, variant: "dashboard" | "closing") {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: salesReportingTimeZone,
    ...(variant === "dashboard"
      ? { dateStyle: "medium" as const, timeStyle: "short" as const }
      : { timeStyle: "short" as const })
  }).format(new Date(value))
}

function PaymentStatusBadge({
  status
}: {
  status: SalesRecentSale["paymentStatus"]
}) {
  return (
    <Badge
      variant={
        status === "PAID" ? "green" : status === "PARTIAL" ? "yellow" : "blue"
      }
    >
      {paymentStatusLabels[status]}
    </Badge>
  )
}

export function SalesRecentSaleRow({
  sale,
  currency,
  variant
}: {
  sale: SalesRecentSale
  currency: Currency
  variant: "dashboard" | "closing"
}) {
  const router = useRouter()
  const detailHref = `/dashboard/sales/order/${sale.id}`
  const cellClassName =
    variant === "closing" ? "px-3 py-2.5" : "px-2 py-3 sm:p-4"

  const openSale = () => router.push(detailHref, { scroll: false })

  return (
    <TableRow
      className="group focus-visible:bg-muted cursor-pointer
        focus-visible:outline-none"
      role="link"
      tabIndex={0}
      aria-label={`Ver detalle de venta de ${formatDateTime(sale.createdAt, variant)}`}
      onClick={openSale}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          openSale()
        }
      }}
    >
      <TableCell className={`${cellClassName} font-medium tabular-nums`}>
        {formatDateTime(sale.createdAt, variant)}
      </TableCell>
      <TableCell
        className={`${cellClassName} ${
          variant === "dashboard" ? "hidden sm:table-cell" : ""
        }`}
      >
        {sale.status === "VOID" ? (
          <Badge variant="destructive">{saleStatusLabels.VOID}</Badge>
        ) : variant === "dashboard" ? (
          <PaymentStatusBadge status={sale.paymentStatus} />
        ) : (
          <Badge variant="green">{saleStatusLabels[sale.status]}</Badge>
        )}
      </TableCell>
      <TableCell
        className={`${cellClassName} ${
          variant === "dashboard" ? "hidden md:table-cell" : ""
        }`}
      >
        <Badge
          variant={
            salesOrderTypeBadgeVariants[sale.orderType] as
              "blue" | "indigo" | "yellow"
          }
        >
          {salesOrderTypeLabels[sale.orderType]}
        </Badge>
      </TableCell>
      <TableCell
        className={`${cellClassName} text-right tabular-nums ${
          variant === "dashboard" ? "hidden sm:table-cell" : ""
        }`}
      >
        {sale.items}
      </TableCell>
      <TableCell
        className={cn(
          `${cellClassName} text-right tabular-nums`,
          sale.status === "VOID" && "text-muted-foreground line-through"
        )}
      >
        {formatPrice(sale.total, currency)}
      </TableCell>
      <TableCell className={`${cellClassName} w-10 text-right`}>
        <ChevronRight
          aria-hidden
          className="text-muted-foreground group-hover:text-foreground"
        />
      </TableCell>
    </TableRow>
  )
}
