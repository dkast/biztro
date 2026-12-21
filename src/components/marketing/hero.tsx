import { allPosts } from "content-collections"
import { ArrowUpRight } from "lucide-react"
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
      className="hero-dusk overflow-clip px-4 pt-28 pb-16 text-center
        text-orange-50 sm:px-8 lg:pt-32 lg:pb-24"
    >
      {latestPost && (
        <Link
          href={`/blog/${latestPost._meta.path}`}
          prefetch={false}
          className="inline-block text-xs font-medium tracking-normal
            text-balance text-orange-200 underline-offset-4 hover:underline
            sm:text-sm"
        >
          Nuevo · {latestPost.title}{" "}
          <ArrowUpRight aria-hidden className="inline size-4" />
        </Link>
      )}
      <h1 className="morning-headline font-display mt-5 text-balance">
        Cambia tus precios.{" "}
        <span className="block text-orange-400">No vuelvas a imprimir.</span>
      </h1>
      <p
        className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty
          text-orange-100/85 sm:text-lg lg:text-xl"
      >
        Para cafeterías, restaurantes y puestos de comida. Actualiza tu menú con
        el mismo QR, organiza comandas y lleva tus ventas desde tu teléfono o
        computadora.
      </p>
      <div
        className="mx-auto mt-8 mb-12 flex max-w-xl flex-col items-center gap-3
          sm:flex-row sm:gap-6"
      >
        <Waitlist />
        <a
          href={exampleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm
            font-medium text-orange-50 underline-offset-4 hover:text-orange-200
            hover:underline"
        >
          Ver menú de ejemplo
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
      <MenuDemo exampleUrl={exampleUrl} />
    </section>
  )
}
