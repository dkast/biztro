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
      className="overflow-clip border-b border-stone-300/60 px-4 pt-22 pb-12
        text-center sm:px-8 lg:pt-24 lg:pb-16 dark:border-white/10"
    >
      {latestPost && (
        <Link
          href={`/blog/${latestPost._meta.path}`}
          prefetch={false}
          className="inline-block text-xs font-medium text-balance
            text-orange-700 hover:underline sm:text-sm dark:text-orange-400"
        >
          Nuevo · {latestPost.title}{" "}
          <ArrowUpRight aria-hidden className="inline size-4" />
        </Link>
      )}
      <h1 className="morning-headline font-display mt-3 text-balance">
        Tu menú al día.{" "}
        <span className="block text-orange-600 md:inline dark:text-orange-400">
          El mismo QR.
        </span>
      </h1>
      <p
        className="mt-4 text-lg text-balance text-taupe-700 lg:text-2xl
          dark:text-taupe-200"
      >
        Actualiza precios sin volver a imprimir las cartas de cada mesa.
      </p>
      <div
        className="mx-auto mt-5 mb-6 flex max-w-xl flex-col items-center gap-1
          sm:flex-row sm:gap-6"
      >
        <Waitlist light />
        <a
          href={exampleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm
            font-medium hover:text-orange-700 hover:underline
            dark:hover:text-orange-300"
        >
          Ver menú de ejemplo
          <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </div>
      <MenuDemo exampleUrl={exampleUrl} />
    </section>
  )
}
