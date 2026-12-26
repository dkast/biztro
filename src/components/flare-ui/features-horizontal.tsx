"use client"

import React, { Activity, useEffect, useRef, useState } from "react"
import * as Lightbox from "@ramka/react/lightbox"
import { Maximize2 } from "lucide-react"
import { motion, useInView } from "motion/react"
import Image from "next/image"
import { Accordion as AccordionPrimitive } from "radix-ui"

import ScreenshotViewer from "@/components/marketing/screenshot-viewer"
import { cn } from "@/lib/utils"

type CardDataProps = {
  id: number
  title: string
  content: string
  image?: string
  video?: string
  icon?: React.ReactNode
}

export type FeaturesProps = {
  collapseDelay?: number
  ltr?: boolean
  linePosition?: "left" | "right" | "top" | "bottom"
  /** When set, renders "{stepLabel} N" above each step title. */
  stepLabel?: string
  data: CardDataProps[]
}

export default function Features({
  collapseDelay = 5000,
  ltr = false,
  linePosition = "bottom",
  stepLabel,
  data = []
}: FeaturesProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(-1)
  // Autoplay waits while an image is open in the viewer.
  const [isViewing, setIsViewing] = useState(false)

  const screenshots = data.flatMap(item =>
    item.image
      ? [{ itemId: String(item.id), src: item.image, title: item.title }]
      : []
  )

  const carouselRef = useRef<HTMLUListElement>(null)
  const ref = useRef(null)
  const isInView = useInView(ref, {
    once: true,
    amount: 0.5
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isInView) {
        setCurrentIndex(0)
      } else {
        setCurrentIndex(-1)
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [isInView])

  const scrollToIndex = (
    index: number,
    behavior: ScrollBehavior = "smooth"
  ) => {
    if (carouselRef.current) {
      const card = carouselRef.current.querySelectorAll(".card")[index]
      if (card) {
        const cardRect = card.getBoundingClientRect()
        const carouselRect = carouselRef.current.getBoundingClientRect()
        const offset =
          cardRect.left -
          carouselRect.left -
          (carouselRect.width - cardRect.width) / 2

        carouselRef.current.scrollTo({
          left: carouselRef.current.scrollLeft + offset,
          behavior
        })
      }
    }
  }

  // Keeps the section on the viewer's image, so it closes back onto it.
  const showViewedImage = (itemId: string) => {
    const index = data.findIndex(item => String(item.id) === itemId)
    setCurrentIndex(index)
    scrollToIndex(index, "instant")
  }

  useEffect(() => {
    if (!isInView || isViewing || data.length === 0) return
    const timer = setInterval(() => {
      setCurrentIndex(prevIndex =>
        prevIndex !== undefined ? (prevIndex + 1) % data.length : 0
      )
    }, collapseDelay)

    return () => clearInterval(timer)
  }, [currentIndex, collapseDelay, data.length, isInView, isViewing])

  useEffect(() => {
    if (!isInView || isViewing || data.length === 0) return
    const handleAutoScroll = () => {
      const nextIndex =
        (currentIndex !== undefined ? currentIndex + 1 : 0) % data.length
      scrollToIndex(nextIndex)
    }

    const autoScrollTimer = setInterval(handleAutoScroll, collapseDelay)

    return () => clearInterval(autoScrollTimer)
  }, [currentIndex, collapseDelay, data.length, isInView, isViewing])

  useEffect(() => {
    const carousel = carouselRef.current
    if (carousel) {
      const handleScroll = () => {
        const scrollLeft = carousel.scrollLeft
        const cardWidth = carousel.querySelector(".card")?.clientWidth || 0
        const newIndex = Math.min(
          Math.floor(scrollLeft / cardWidth),
          data.length - 1
        )
        setCurrentIndex(newIndex)
      }

      carousel.addEventListener("scroll", handleScroll)
      return () => carousel.removeEventListener("scroll", handleScroll)
    }
  }, [data.length])

  const isVerticalLine = linePosition === "left" || linePosition === "right"
  const isHorizontalLine = linePosition === "top" || linePosition === "bottom"

  return (
    <section ref={ref} id="features">
      {/* ── Desktop step cards ── */}
      <div
        className={cn("hidden md:flex", ltr ? "justify-end" : "justify-start")}
      >
        <AccordionPrimitive.Root
          className="grid w-full gap-x-6 py-8 md:grid-cols-3 lg:gap-x-10"
          type="single"
          defaultValue={`item-${currentIndex}`}
          value={`item-${currentIndex}`}
          onValueChange={(value: string) =>
            setCurrentIndex(Number(value.split("-")[1]))
          }
        >
          {data.map((item, index) => {
            const isActive = currentIndex === index
            return (
              <AccordionPrimitive.Item
                key={item.id}
                className="group relative cursor-pointer pb-6"
                value={`item-${index}`}
              >
                {/* Progress indicator — vertical */}
                {isVerticalLine && (
                  <div
                    className={cn(
                      `absolute top-0 bottom-0 w-0.5 overflow-hidden
                      rounded-full bg-orange-200/70 dark:bg-stone-800`,
                      linePosition === "right"
                        ? "right-0 left-auto"
                        : "right-auto left-0"
                    )}
                  >
                    <div
                      className={cn(
                        `absolute top-0 left-0 w-full origin-top transition-all
                        ease-linear`,
                        "bg-primary dark:bg-orange-400",
                        isActive ? "h-full" : "h-0"
                      )}
                      style={{
                        transitionDuration: isActive
                          ? `${collapseDelay}ms`
                          : "0s"
                      }}
                    />
                  </div>
                )}

                {/* Progress indicator — horizontal */}
                {isHorizontalLine && (
                  <div
                    className={cn(
                      `absolute right-0 left-0 h-0.5 overflow-hidden
                      rounded-full bg-orange-200/70 dark:bg-stone-800`,
                      linePosition === "bottom" ? "bottom-0" : "top-0"
                    )}
                  >
                    <div
                      className={cn(
                        `absolute left-0 h-full origin-left transition-all
                        ease-linear`,
                        "bg-primary dark:bg-orange-400",
                        linePosition === "bottom" ? "bottom-0" : "top-0",
                        isActive ? "w-full" : "w-0"
                      )}
                      style={{
                        transitionDuration: isActive
                          ? `${collapseDelay}ms`
                          : "0s"
                      }}
                    />
                  </div>
                )}

                <AccordionPrimitive.Header>
                  <AccordionPrimitive.Trigger className="w-full text-left">
                    <div className="flex flex-col items-center gap-3">
                      {/* Icon */}
                      <div
                        className={cn(
                          `relative flex size-14 shrink-0 items-center
                          justify-center rounded-2xl ring-1 transition-colors
                          duration-200`,
                          isActive
                            ? `bg-orange-700 text-orange-50 ring-orange-800/20
                              dark:bg-orange-600 dark:ring-orange-400/40`
                            : `bg-orange-100 text-orange-800 ring-orange-200
                              dark:bg-orange-500/15 dark:text-orange-300
                              dark:ring-orange-400/25`
                        )}
                      >
                        {/* Subtle glow behind active icon */}
                        {isActive && (
                          <span
                            className="absolute inset-0 -z-10 rounded-2xl
                              opacity-40 blur-lg"
                            style={{
                              background:
                                "var(--primary, oklch(64.6% 0.222 41.116))"
                            }}
                          />
                        )}
                        {item.icon}
                      </div>

                      {stepLabel && (
                        <span
                          className={cn(
                            `text-xs font-semibold tracking-widest uppercase
                            transition-colors duration-200`,
                            isActive
                              ? "text-primary dark:text-taupe-200"
                              : "text-taupe-400 dark:text-taupe-600"
                          )}
                        >
                          {stepLabel} {index + 1}
                        </span>
                      )}

                      {/* Title */}
                      <h3
                        className={cn(
                          `font-display text-lg font-semibold tracking-tight
                          transition-colors duration-200`,
                          isActive
                            ? "text-taupe-950 dark:text-taupe-50"
                            : "text-taupe-600 dark:text-taupe-400"
                        )}
                      >
                        {item.title}
                      </h3>

                      {/* Description */}
                      <p
                        className={cn(
                          `text-center text-sm leading-relaxed text-pretty
                          transition-colors duration-200`,
                          isActive
                            ? "text-taupe-700 dark:text-taupe-300"
                            : "text-taupe-500 dark:text-taupe-500"
                        )}
                      >
                        {item.content}
                      </p>
                    </div>
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
              </AccordionPrimitive.Item>
            )
          })}
        </AccordionPrimitive.Root>
      </div>

      {/* ── Image / Video display ── */}
      <Lightbox.Root
        onOpenChange={setIsViewing}
        onValueChange={showViewedImage}
      >
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-xl sm:rounded-2xl",
            "aspect-2984/1644",
            `bg-orange-100/50 ring-1 ring-orange-200/80 dark:bg-stone-900
            dark:ring-stone-800`,
            ltr && "md:order-1"
          )}
        >
          {data.map((item, index) => {
            const isActive = currentIndex === index
            return (
              <Activity key={item.id} mode={isActive ? "visible" : "hidden"}>
                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.45,
                    ease: [0.25, 0.46, 0.45, 0.94]
                  }}
                >
                  {item.image ? (
                    <Lightbox.Trigger
                      itemId={String(item.id)}
                      aria-label={`Ampliar imagen: ${item.title}`}
                      className="absolute inset-0 cursor-zoom-in
                        touch-manipulation rounded-xl select-none
                        focus-visible:outline-2 focus-visible:-outline-offset-2
                        focus-visible:outline-orange-700 active:opacity-90
                        sm:rounded-2xl"
                    >
                      {({ imageRef }) => (
                        <>
                          <Image
                            ref={imageRef}
                            src={item.image ?? ""}
                            alt={item.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1100px"
                            className="object-contain object-top"
                            priority={index === 0}
                          />
                          <span
                            aria-hidden
                            className="absolute right-2 bottom-2 rounded-full
                              bg-taupe-950/70 p-1.5 text-orange-50"
                          >
                            <Maximize2 className="size-4" />
                          </span>
                        </>
                      )}
                    </Lightbox.Trigger>
                  ) : item.video ? (
                    <video
                      preload="auto"
                      src={item.video}
                      className="absolute inset-0 h-full w-full object-cover"
                      autoPlay
                      loop
                      muted
                    />
                  ) : null}
                </motion.div>
              </Activity>
            )
          })}
        </div>
        <ScreenshotViewer screenshots={screenshots} />
      </Lightbox.Root>

      {/* ── Mobile carousel ── */}
      <ul
        ref={carouselRef}
        className="flex snap-x snap-mandatory [scrollbar-width:none] flex-nowrap
          overflow-x-auto py-8 [-ms-overflow-style:none] md:hidden
          [&::-webkit-scrollbar]:hidden"
        style={{ padding: "32px calc(50%)" }}
      >
        {data.map((item, index) => {
          const isActive = currentIndex === index
          return (
            <li
              key={item.id}
              className={cn(
                `card relative mr-6 grid shrink-0 snap-center items-start gap-2
                rounded-xl px-4 py-4`,
                "w-65 transition-colors duration-200",
                isActive
                  ? `bg-orange-100/60 ring-1 ring-orange-200/80
                    dark:bg-stone-900 dark:ring-stone-700`
                  : "bg-transparent"
              )}
              onClick={() => setCurrentIndex(index)}
            >
              {/* Progress bar */}
              <div
                className="h-0.5 w-full overflow-hidden rounded-full
                  bg-orange-200/70 dark:bg-stone-800"
              >
                <div
                  className={cn(
                    "h-full origin-left transition-all ease-linear",
                    "bg-primary dark:bg-orange-400",
                    isActive ? "w-full" : "w-0"
                  )}
                  style={{
                    transitionDuration: isActive ? `${collapseDelay}ms` : "0s"
                  }}
                />
              </div>
              {stepLabel && (
                <span
                  className="text-xs font-semibold tracking-widest
                    text-taupe-500 uppercase"
                >
                  {stepLabel} {index + 1}
                </span>
              )}
              <h2
                className={cn(
                  "font-display text-base font-semibold transition-colors",
                  isActive
                    ? "text-taupe-950 dark:text-taupe-50"
                    : "text-taupe-600 dark:text-taupe-400"
                )}
              >
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-pretty text-taupe-500">
                {item.content}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
