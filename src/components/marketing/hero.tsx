import { ArrowUpRight } from "lucide-react"

import { exampleUrl } from "@/components/marketing/how-it-works-qr"
import { MenuDemo } from "@/components/marketing/menu-demo"
import Waitlist from "@/components/marketing/waitlist"

export default function Hero() {
  return (
    <section
      id="hero"
      className="mx-auto grid max-w-7xl items-center gap-7 px-5 pt-24 pb-10
        sm:px-8 md:grid-cols-2 md:gap-6 lg:gap-14 lg:pb-20"
    >
      <div>
        <h1 className="morning-headline font-display">
          Tu menú al día.
          <br />
          <span className="text-orange-600 dark:text-orange-400">
            El mismo QR.
          </span>
        </h1>
        <p
          className="mt-6 max-w-lg text-lg leading-snug text-pretty
            text-taupe-700 lg:text-2xl dark:text-taupe-200"
        >
          ¿Cambió un precio o se agotó un platillo? Actualiza tu menú en Biztro
          y publícalo sin volver a imprimir las cartas de cada mesa.
        </p>
        <p className="mt-8 mb-3 font-semibold">Solicita acceso anticipado</p>
        <Waitlist light />
        <a
          href={exampleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-1 font-semibold
            underline underline-offset-4 hover:text-orange-700
            dark:hover:text-orange-300"
        >
          Ver un menú de ejemplo <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
      <MenuDemo />
    </section>
  )
}
