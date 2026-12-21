"use client"

import React, { useEffect, useState } from "react"
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform
} from "motion/react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Navbar({
  children,
  showLinks = false,
  section
}: {
  children?: React.ReactNode
  showLinks?: boolean
  /** Names a marketing section next to the wordmark and links to its index. */
  section?: "blog"
}) {
  // Landing and blog share the cream header and the Allo wordmark.
  const warm = showLinks || Boolean(section)
  // Use Framer Motion's scroll tracking to derive animation values
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 64], [0, 1], { clamp: true })
  const boxShadow = useTransform(
    scrollY,
    [0, 64],
    ["none", "0 6px 20px rgba(2,6,23,0.08)"],
    { clamp: true }
  )
  // The landing starts and ends at night; stay see-through over those bands.
  const [overNight, setOverNight] = useState(showLinks)
  useMotionValueEvent(scrollY, "change", y => {
    if (showLinks) setOverNight(isOverNight(y))
  })
  useEffect(() => {
    if (showLinks) setOverNight(isOverNight(window.scrollY))
  }, [showLinks])
  const night = showLinks && overNight

  return (
    <motion.header
      className="group fixed inset-x-0 top-0 z-50 flex h-16 bg-transparent"
      data-night={night || undefined}
      style={{ boxShadow: night ? "none" : boxShadow }}
    >
      <motion.div
        aria-hidden
        className={cn(
          `pointer-events-none absolute inset-0 backdrop-blur-sm
          transition-opacity duration-300`,
          warm
            ? "bg-orange-50/95 dark:bg-taupe-950/95"
            : "bg-taupe-100/70 dark:bg-taupe-950/70"
        )}
        style={{ opacity: showLinks ? (night ? 0 : 1) : opacity }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
      <div
        className="absolute inset-0 mx-auto flex w-full max-w-7xl items-center
          justify-between px-4 sm:px-6 lg:px-8"
      >
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            prefetch={false}
            className="flex flex-row items-center gap-2"
          >
            <Image
              src="/logo-bistro.svg"
              alt="Logo de Biztro"
              width={32}
              height={32}
              unoptimized
            />
            <span
              className={cn(
                `text-taupe-950 transition-colors duration-300
                group-data-night:text-orange-50 dark:text-taupe-50`,
                warm
                  ? "text-2xl font-semibold tracking-tight"
                  : "font-sans text-xl font-semibold",
                // No room for both words on the narrowest phones.
                section && "max-[22.5rem]:sr-only"
              )}
            >
              biztro
            </span>
          </Link>
          {section && (
            <Link
              href={`/${section}`}
              className="inline-flex min-h-11 items-center text-2xl
                font-semibold tracking-tight text-orange-700
                dark:text-orange-300"
            >
              {section}
            </Link>
          )}
        </div>
        {showLinks && (
          <nav className="hidden space-x-6 text-base font-semibold md:flex">
            <a
              href="#how-it-works"
              className="text-taupe-700 transition-colors duration-300
                group-data-night:text-orange-100/80 hover:text-taupe-950
                group-data-night:hover:text-orange-50 dark:text-taupe-300
                dark:hover:text-taupe-50"
            >
              Cómo funciona
            </a>
            <a
              href="#benefits"
              className="text-taupe-700 transition-colors duration-300
                group-data-night:text-orange-100/80 hover:text-taupe-950
                group-data-night:hover:text-orange-50 dark:text-taupe-300
                dark:hover:text-taupe-50"
            >
              Ventas y cocina
            </a>
            <a
              href="#pricing"
              className="text-taupe-700 transition-colors duration-300
                group-data-night:text-orange-100/80 hover:text-taupe-950
                group-data-night:hover:text-orange-50 dark:text-taupe-300
                dark:hover:text-taupe-50"
            >
              Precios
            </a>
          </nav>
        )}
        {children}
        <Link href="/dashboard" prefetch={false}>
          <Button
            variant="default"
            size="xs"
            className="rounded-full bg-taupe-950 px-4 text-taupe-50 shadow-xs
              transition-colors duration-300 group-data-night:bg-orange-50
              group-data-night:text-taupe-950 hover:bg-taupe-800
              group-data-night:hover:bg-orange-100 dark:bg-taupe-100
              dark:text-taupe-950 dark:hover:bg-taupe-200"
          >
            Acceder a mi cuenta
          </Button>
        </Link>
      </div>
    </motion.header>
  )
}

function isOverNight(y: number) {
  if (y < 280) return true
  const closing = document.querySelector(".closing-flood, .closing-static")
  if (!closing) return false
  const { top, height } = closing.getBoundingClientRect()
  // Matches the night layer in ClosingFlood reaching the top of the viewport.
  return (window.innerHeight - top) / (height + window.innerHeight) > 0.64
}
