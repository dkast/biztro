import { ChevronRight } from "lucide-react"
import Link from "next/link"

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

function SaleRowStatusBadge({
  sale,
  variant
}: {
  sale: SalesRecentSale
  variant: "dashboard" | "closing"
}) {
  if (sale.status === "VOID") {
    return <Badge variant="destructive">{saleStatusLabels.VOID}</Badge>
  }

  if (variant === "closing") {
    return <Badge variant="green">{saleStatusLabels[sale.status]}</Badge>
  }

  return (
    <Badge
      variant={
        sale.paymentStatus === "PAID"
          ? "green"
          : sale.paymentStatus === "PARTIAL"
            ? "yellow"
            : "blue"
      }
    >
      {paymentStatusLabels[sale.paymentStatus]}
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
  const detailHref = `/dashboard/sales/order/${sale.id}`
  const formattedDate = formatDateTime(sale.createdAt, variant)
  const cellClassName =
    variant === "closing" ? "px-3 py-2.5" : "px-2 py-3 sm:p-4"

  return (
    <TableRow className="group focus-within:bg-muted/60 relative transform-gpu">
      <TableCell className={`${cellClassName} font-medium tabular-nums`}>
        <Link
          href={detailHref}
          scroll={false}
          aria-label={`Ver detalle de venta de ${formattedDate}`}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {formattedDate}
        </Link>
        {variant === "dashboard" && (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:hidden">
            <SaleRowStatusBadge sale={sale} variant={variant} />
            <span className="text-muted-foreground text-xs font-normal">
              {salesOrderTypeLabels[sale.orderType]}
            </span>
            <span
              aria-hidden="true"
              className="text-muted-foreground text-xs font-normal"
            >
              ·
            </span>
            <span
              className="text-muted-foreground text-xs font-normal tabular-nums"
            >
              {sale.items} u.
            </span>
          </div>
        )}
      </TableCell>
      <TableCell
        className={`${cellClassName} ${
          variant === "dashboard" ? "hidden sm:table-cell" : ""
        }`}
      >
        <SaleRowStatusBadge sale={sale} variant={variant} />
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
          aria-hidden="true"
          className="text-muted-foreground group-hover:text-foreground
            inline-block size-4"
        />
      </TableCell>
    </TableRow>
  )
}
