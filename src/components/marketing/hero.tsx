import { ArrowUpRight } from "lucide-react"
import Image from "next/image"

import { exampleUrl } from "@/components/marketing/how-it-works-qr"
import Waitlist from "@/components/marketing/waitlist"
import phone from "../../../public/handheld-menu.png"
import courtyard from "../../../public/landing-bg.png"

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative isolate overflow-hidden bg-stone-900 text-orange-50"
    >
      <Image
        src={courtyard}
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover"
      />
      <div className="morning-shade" />
      <div
        className="relative mx-auto grid max-w-7xl items-center px-5 pt-16
          sm:px-8 md:grid-cols-2"
      >
        <div className="relative z-10 flex flex-col items-start pt-12 md:py-20">
          <h1 className="morning-headline font-display font-semibold">
            Tu menú al día.
            <br />
            El mismo QR.
          </h1>
          <p
            className="mt-6 max-w-lg text-lg leading-relaxed text-pretty
              sm:text-xl"
          >
            ¿Cambió un precio o se agotó un platillo? Actualiza tu menú en
            Biztro y publícalo sin volver a imprimir las cartas de cada mesa.
          </p>
          <p className="mt-8 mb-3 text-sm font-medium">
            Solicita acceso anticipado
          </p>
          <Waitlist />
          <a
            href={exampleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-1 font-medium
              underline underline-offset-4 hover:text-orange-200"
          >
            Ver un menú de ejemplo{" "}
            <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>
        <Image
          src={phone}
          alt="Menú digital de una pizzería abierto en un celular"
          className="morning-phone"
          sizes="(min-width: 1280px) 640px, (min-width: 768px) 50vw, 100vw"
          preload
        />
      </div>
    </section>
  )
}
