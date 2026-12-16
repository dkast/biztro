import { allPosts } from "content-collections"
import { ArrowRight, ArrowUpRight, Sparkle } from "lucide-react"
import Link from "next/link"

import { exampleUrl } from "@/components/marketing/how-it-works-qr"
import { MenuDemo } from "@/components/marketing/menu-demo"
import Waitlist from "@/components/marketing/waitlist"

export default function Hero() {
  const latestPost = allPosts.toSorted((a, b) =>
    b.date.localeCompare(a.date)
  )[0]

  return (
    <section
      id="hero"
      className="overflow-clip border-b border-stone-300/60
        dark:border-white/10"
    >
      <div
        className="mx-auto grid max-w-7xl items-center gap-10 px-5 pt-24 pb-10
          sm:px-8 md:grid-cols-2 md:gap-6 lg:pt-36 lg:pb-20"
      >
        <div>
          {latestPost && (
            <Link
              href={`/blog/${latestPost._meta.path}`}
              prefetch={false}
              className="mb-5 inline-flex items-center gap-2 rounded-full border
                border-stone-300 px-3 py-1 text-xs text-pretty
                hover:border-orange-500 sm:text-sm dark:border-stone-600"
            >
              <span className="font-semibold">Nuevo:</span>
              {latestPost.title}
              <ArrowRight aria-hidden className="size-4 shrink-0" />
            </Link>
          )}
          <h1 className="morning-headline font-display">
            Tu menú al día.
            <br />
            <span className="text-orange-600 dark:text-orange-400">
              El mismo QR.
            </span>
          </h1>
          <p
            className="mt-5 max-w-lg text-lg leading-snug text-pretty
              text-taupe-700 lg:text-xl dark:text-taupe-200"
          >
            ¿Cambió un precio o se agotó un platillo? Actualiza tu menú en
            Biztro y publícalo sin volver a imprimir las cartas de cada mesa.
          </p>
          <ul
            className="mt-5 mb-8 flex flex-wrap gap-1 text-xs sm:gap-2
              lg:text-sm"
          >
            {["Sin reimpresiones", "Cambios al instante", "QR dinámico"].map(
              benefit => (
                <li
                  key={benefit}
                  className="flex items-center gap-1.5 rounded-full border
                    border-stone-300 px-1.5 py-1 sm:px-2.5
                    dark:border-stone-600"
                >
                  <Sparkle
                    aria-hidden
                    className="hidden size-3 fill-current text-orange-600
                      sm:block"
                  />
                  {benefit}
                </li>
              )
            )}
          </ul>
          <Waitlist light />
          <a
            href={exampleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-1
              font-semibold underline underline-offset-4 hover:text-orange-700
              dark:hover:text-orange-300"
          >
            Ver un menú de ejemplo{" "}
            <ArrowUpRight aria-hidden className="size-4 text-orange-600" />
          </a>
          <p className="text-sm text-taupe-600 dark:text-taupe-300">
            Acceso anticipado para restaurantes y cafeterías
          </p>
        </div>
        <MenuDemo />
      </div>
    </section>
  )
}
