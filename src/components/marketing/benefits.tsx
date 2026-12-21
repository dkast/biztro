import type { CSSProperties } from "react"
import { ChefHat, ReceiptText } from "lucide-react"

import { BenefitsOrderDetails } from "@/components/marketing/benefits-order-details"
import TitleSection from "@/components/marketing/title-section"

export default function Benefits() {
  return (
    <section
      id="benefits"
      className="dusk-seam bg-stone-900 px-5 py-36 text-orange-50 sm:px-8
        sm:py-48"
      style={{ "--dusk-seam-bg": "var(--color-stone-900)" } as CSSProperties}
    >
      <div
        className="relative z-10 mx-auto grid max-w-5xl items-center gap-12
          lg:grid-cols-2 lg:gap-20"
      >
        <div>
          <TitleSection
            title="¿Y después de tomar el pedido?"
            align="left"
            inverted
          />
          <p
            className="mt-5 max-w-prose text-lg leading-relaxed text-pretty
              text-orange-100"
          >
            Cuando tu negocio crece, Biztro también te ayuda con la cocina y la
            caja.
          </p>
          <h3
            className="mt-9 flex items-center gap-3 text-xl leading-snug
              font-semibold tracking-tight"
          >
            <ChefHat aria-hidden /> Comandas en cocina
          </h3>
          <p
            className="mt-2 max-w-prose leading-relaxed text-pretty
              text-stone-200"
          >
            Tu equipo ve cada pedido conforme entra y marca los que ya salieron
            para que no se pierda ninguna orden.
          </p>
          <h3
            className="mt-7 flex items-center gap-3 text-xl leading-snug
              font-semibold tracking-tight"
          >
            <ReceiptText aria-hidden /> Ventas y cierre del día
          </h3>
          <p
            className="mt-2 max-w-prose leading-relaxed text-pretty
              text-stone-200"
          >
            Consulta cuánto vendiste en el turno, lleva el control de cuentas
            por cobrar y haz tu corte de caja al cerrar.
          </p>
        </div>
        <figure className="mx-auto w-full max-w-md">
          <div
            className="rounded-xl bg-orange-50 p-6 text-stone-950 shadow-xl
              sm:p-9"
          >
            <div
              className="flex items-baseline justify-between border-b
                border-dashed border-stone-400 pb-5"
            >
              <span className="font-display text-3xl font-bold tracking-tight">
                Mesa 4
              </span>
              <span className="tabular-nums">Orden #18</span>
            </div>
            <p className="mt-6 flex justify-between gap-4 tabular-nums">
              1 Pizza margarita <span>$180</span>
            </p>
            <p className="mt-3 flex justify-between gap-4 tabular-nums">
              2 Limonadas <span>$80</span>
            </p>
            <p
              className="mt-6 flex justify-between border-t border-dashed
                border-stone-400 pt-5 text-xl font-semibold tabular-nums"
            >
              Total <span>$260</span>
            </p>
            <BenefitsOrderDetails />
          </div>
          <figcaption className="mt-4 text-center text-sm text-stone-300">
            Ejemplo de una orden en pesos mexicanos
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
