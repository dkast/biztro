"use client"

import { Crown } from "lucide-react"
import Link from "next/link"

import {
  Banner,
  BannerAction,
  BannerClose,
  BannerIcon,
  BannerTitle
} from "@/components/kibo-ui/banner"

export function SalesProBanner() {
  return (
    <Banner
      inset
      className="bg-background text-foreground border-border border"
    >
      <BannerIcon icon={Crown} className="text-warning-foreground" />
      <BannerTitle>
        Actualiza a Pro para desbloquear punto de venta, cobros y cierre diario.
      </BannerTitle>
      <BannerAction asChild>
        <Link
          href="/dashboard/settings/billing"
          prefetch={false}
          className="hover:text-foreground"
        >
          Actualizar a Pro
        </Link>
      </BannerAction>
      <BannerClose aria-label="Cerrar aviso" />
    </Banner>
  )
}
