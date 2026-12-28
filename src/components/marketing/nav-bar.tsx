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
  blog = false
}: {
  children?: React.ReactNode
  showLinks?: boolean
  blog?: boolean
}) {
  // Landing and blog share the night-to-cream header and the Allo wordmark.
  const warm = showLinks || blog
  // Use Framer Motion's scroll tracking to derive animation values
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 64], [0, 1], { clamp: true })
  const boxShadow = useTransform(
    scrollY,
    [0, 64],
    ["none", "0 6px 20px rgba(2,6,23,0.08)"],
    { clamp: true }
  )
  // Both start at night (the landing also ends there); stay see-through over it.
  const [overNight, setOverNight] = useState(warm)
  // From the landing's closing line on, content scrolls under the logo, so the
  // night header needs a backdrop.
  const [isPastClosing, setIsPastClosing] = useState(false)
  useMotionValueEvent(scrollY, "change", y => {
    if (warm) setOverNight(isOverNight(y, blog))
    if (showLinks) setIsPastClosing(isClosingLineAtNav())
  })
  useEffect(() => {
    if (warm) setOverNight(isOverNight(window.scrollY, blog))
    if (showLinks) setIsPastClosing(isClosingLineAtNav())
  }, [warm, blog, showLinks])
  const night = warm && overNight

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
        style={{ opacity: warm ? (night ? 0 : 1) : opacity }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
      {showLinks && (
        <div
          aria-hidden
          className={cn(
            `pointer-events-none absolute inset-0 bg-(--dusk-0)
            transition-opacity duration-300`,
            isPastClosing ? "opacity-100" : "opacity-0"
          )}
        />
      )}
      <div
        className="absolute inset-0 mx-auto flex w-full max-w-7xl items-center
          justify-between px-4 sm:px-6 lg:px-8"
      >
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
                : "text-xl font-semibold"
            )}
          >
            biztro
          </span>
        </Link>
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

export function isClosingLineAtNav() {
  const line = findRendered(".closing-line")
  // The header is 64px tall; the rest is lead time for the backdrop's fade.
  return line !== undefined && line.getBoundingClientRect().top < 96
}

export function isOverNight(y: number, blog: boolean) {
  if (blog) {
    // Turn solid before the left-aligned title slides under the logo.
    return y < 48 && findRendered(".blog-sunset") !== undefined
  }
  if (y < 280) return true
  const closing = findRendered(".closing-flood, .closing-static")
  if (!closing) return false
  const { top, height } = closing.getBoundingClientRect()
  // Matches the night layer in ClosingFlood reaching the top of the viewport.
  return (window.innerHeight - top) / (height + window.innerHeight) > 0.64
}

// Next.js can keep a hidden copy of the page in the DOM, which measures as 0.
function findRendered(selector: string) {
  return [...document.querySelectorAll(selector)].find(
    element => element.getClientRects().length > 0
  )
}
