import { CornerRightUp, Link2, Printer, Smartphone } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import QRimage from "../../../public/qr-example.png"

export const exampleUrl = "https://la-bella-italia.biztro.co"

const channels = [
  {
    Icon: Printer,
    title: "Imprime tu código QR",
    description: "Úsalo en mostrador, mesas, carrito o volantes."
  },
  {
    Icon: Link2,
    title: "Manda el enlace",
    description: "Compártelo en WhatsApp, Instagram o Google Maps."
  },
  {
    Icon: Smartphone,
    title: "Se abre con la cámara",
    description:
      "Tus clientes lo ven directo en su navegador desde cualquier teléfono."
  }
]

export function HowItWorksShare() {
  return (
    <div
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16"
    >
      {/* Copy + channels */}
      <div>
        <h3
          className="font-display text-2xl leading-snug font-semibold
            tracking-tight text-balance text-taupe-950 sm:text-3xl
            dark:text-taupe-50"
        >
          Pon tu menú donde te compran
        </h3>
        <p
          className="mt-4 max-w-lg text-lg leading-relaxed text-pretty
            text-taupe-700 dark:text-taupe-300"
        >
          Descarga tu código QR desde el editor. Pégalo en tu barra, tu puesto o
          tus mesas, y manda el enlace por WhatsApp o Instagram.
        </p>
        <ul className="mt-8 flex flex-col gap-5">
          {channels.map(({ Icon, title, description }) => (
            <li key={title} className="flex items-start gap-4">
              <div
                className="flex size-10 shrink-0 items-center justify-center
                  rounded-lg border border-orange-200 bg-orange-100
                  dark:border-orange-400/25 dark:bg-orange-500/15"
              >
                <Icon className="size-5 text-orange-800 dark:text-orange-300" />
              </div>
              <p
                className="pt-0.5 leading-relaxed text-pretty text-taupe-700
                  dark:text-taupe-300"
              >
                <span
                  className="font-semibold text-taupe-950 dark:text-taupe-100"
                >
                  {title}.{" "}
                </span>
                {description}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {/* QR scene */}
      <div
        className="relative isolate overflow-hidden rounded-xl px-6 py-12 ring-1
          ring-taupe-900/20 sm:px-10 sm:py-14 dark:ring-white/10"
      >
        <Image
          src="/qr-background.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 512px, 100vw"
          className="-z-10 object-cover"
        />
        {/* Scrim so the card and chip stay legible over the photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-taupe-950/65"
        />

        {/* Published chip */}
        <div
          className="absolute top-4 left-4 inline-flex items-center gap-2
            rounded-full bg-taupe-50 py-1 pr-3 pl-2 text-xs font-medium
            text-taupe-700 shadow-sm ring-1 ring-taupe-950/5 sm:top-5 sm:left-5
            dark:bg-taupe-900 dark:text-taupe-200 dark:ring-white/10"
        >
          <span className="relative flex size-2">
            <span
              className="absolute inline-flex size-full animate-ping
                rounded-full bg-green-500 opacity-60"
            />
            <span
              className="relative inline-flex size-2 rounded-full bg-green-600"
            />
          </span>
          Menú publicado
        </div>

        {/* Table tent card */}
        <Link
          href={exampleUrl}
          target="_blank"
          rel="noopener noreferrer"
          prefetch={false}
          className="group mx-auto block w-fit rounded-xl outline-none
            focus-visible:ring-2 focus-visible:ring-orange-500/60
            focus-visible:ring-offset-2 focus-visible:ring-offset-taupe-950"
          aria-label="Abrir el menú de ejemplo"
        >
          <div
            className="mt-7 flex flex-col items-center gap-4 rounded-xl bg-white
              p-2 shadow-xl ring-1 shadow-taupe-900/15 ring-taupe-950/5
              transition-transform duration-300 ease-out
              group-hover:-translate-y-1 dark:bg-taupe-950 dark:shadow-black/40
              dark:ring-white/10"
          >
            <Image
              src={QRimage}
              alt="Código QR de ejemplo"
              width={200}
              height={200}
              className="block size-44 rounded-lg sm:size-52"
            />
          </div>
        </Link>

        <p className="mt-6 text-center text-sm text-taupe-100">
          Escanea o{" "}
          <Link
            href={exampleUrl}
            target="_blank"
            rel="noopener noreferrer"
            prefetch={false}
            className="inline-flex items-center gap-1 font-medium text-white
              underline underline-offset-2 hover:text-orange-200"
          >
            abre el ejemplo
            <CornerRightUp className="size-3" />
          </Link>
        </p>
      </div>
    </div>
  )
}
