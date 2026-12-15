"use client"

import React from "react"
import { motion, useScroll, useTransform } from "motion/react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Navbar({
  children,
  showLinks = false
}: {
  children?: React.ReactNode
  showLinks?: boolean
}) {
  // Use Framer Motion's scroll tracking to derive animation values
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 64], [0, 1], { clamp: true })
  const boxShadow = useTransform(
    scrollY,
    [0, 64],
    ["none", "0 6px 20px rgba(2,6,23,0.08)"],
    { clamp: true }
  )

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 flex h-16 bg-transparent"
      style={{ boxShadow }}
    >
      <motion.div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 backdrop-blur-sm",
          showLinks
            ? "bg-orange-50/95 dark:bg-taupe-950/95"
            : "bg-taupe-100/70 dark:bg-taupe-950/70"
        )}
        style={{ opacity: showLinks ? 1 : opacity }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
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
              "text-taupe-950 dark:text-taupe-50",
              showLinks
                ? "text-2xl font-extrabold tracking-tight"
                : "font-sans text-xl font-semibold"
            )}
          >
            biztro
          </span>
        </Link>
        {showLinks && (
          <nav className="hidden space-x-6 text-base font-semibold md:flex">
            <a
              href="#how-it-works"
              className="text-taupe-700 transition-colors hover:text-taupe-950
                dark:text-taupe-300 dark:hover:text-taupe-50"
            >
              Cómo funciona
            </a>
            <a
              href="#benefits"
              className="text-taupe-700 transition-colors hover:text-taupe-950
                dark:text-taupe-300 dark:hover:text-taupe-50"
            >
              Ventas y cocina
            </a>
            <a
              href="#pricing"
              className="text-taupe-700 transition-colors hover:text-taupe-950
                dark:text-taupe-300 dark:hover:text-taupe-50"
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
              hover:bg-taupe-800 dark:bg-taupe-100 dark:text-taupe-950
              dark:hover:bg-taupe-200"
          >
            Acceder a mi cuenta
          </Button>
        </Link>
      </div>
    </motion.header>
  )
}
