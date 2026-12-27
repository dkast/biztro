"use client"

import { useEffect, useRef, useState } from "react"
import { QRCode } from "react-qrcode-logo"
import {
  BatteryFull,
  Check,
  CloudSun,
  Languages,
  Minus,
  Pencil,
  Plus,
  Signal,
  Wifi
} from "lucide-react"
import { motion, useInView, useReducedMotion } from "motion/react"
import Image from "next/image"

import { Count, Roll, Swap } from "@/components/marketing/stageshow-kit"
import { Cursor, ripple } from "@/components/marketing/stageshow-kit/cursor"
import { Button } from "@/components/ui/button"
import latte from "./assets/latte.webp"
import phone from "./assets/phone-frame.webp"

const formatPrice = (n: number) => `$${Math.round(n)}`

export function MenuDemo({ exampleUrl }: { exampleUrl: string }) {
  const [price, setPrice] = useState(65)
  const [published, setPublished] = useState(60)
  const [language, setLanguage] = useState<"es" | "en">("es")
  const english = language === "en"
  const saved = price === published
  const latestPrice = useRef(price)
  useEffect(() => {
    latestPrice.current = price
  }, [price])
  const { figure, cursorRef, cue, pressed, isPlaying, stop, pause } =
    useAutoplay({
      minus: () => setPrice(p => p - 5),
      plus: () => setPrice(p => p + 5),
      publish: () => setPublished(latestPrice.current),
      en: () => setLanguage("en"),
      es: () => setLanguage("es")
    })

  const demo = (key: DemoTarget) => ({
    "data-demo": key,
    "data-cue": cue === key || undefined,
    "data-pressed": (cue === key && pressed) || undefined
  })

  return (
    <figure
      ref={figure}
      className="menu-demo"
      aria-label="Demo interactiva de un menú de ejemplo"
      data-autoplay={isPlaying || undefined}
      onPointerDownCapture={stop}
      onKeyDownCapture={stop}
      onFocusCapture={stop}
      onPointerEnter={e => e.pointerType === "mouse" && pause(true)}
      onPointerLeave={e => e.pointerType === "mouse" && pause(false)}
    >
      <figcaption className="demo-widget demo-controls">
        <span className="flex items-center gap-2 text-stone-600">
          <Pencil
            aria-hidden
            className="hidden size-4 text-orange-600 sm:block"
          />
          Prueba el editor
        </span>
        <span className="font-medium">
          Precio del latte<span className="hidden sm:inline"> frío</span>
        </span>
        <div
          className="flex items-center justify-between font-bold tabular-nums"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Bajar precio 5 pesos"
            {...demo("minus")}
            disabled={price <= 5}
            onClick={() => setPrice(price - 5)}
          >
            <Minus />
          </Button>
          <output>
            <Count value={price} format={formatPrice} duration={450} />
          </output>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Subir precio 5 pesos"
            {...demo("plus")}
            disabled={price >= 995}
            onClick={() => setPrice(price + 5)}
          >
            <Plus />
          </Button>
        </div>
        <Button
          type="button"
          disabled={saved}
          onClick={() => setPublished(price)}
          {...demo("publish")}
          className="w-full rounded-xl bg-orange-600 px-1 font-semibold
            text-white hover:bg-orange-700 disabled:bg-green-800
            disabled:opacity-100 lg:h-12 lg:text-base"
        >
          <Swap id={saved ? "saved" : "dirty"} duration={320}>
            <span className="inline-flex items-center gap-1.5">
              {saved && <Check className="size-4" />}
              {saved ? "Publicado" : "Publicar"}
            </span>
          </Swap>
        </Button>
      </figcaption>
      <div className="demo-phone">
        <Image
          src={phone}
          alt=""
          preload
          sizes="(min-width: 1024px) 318px, (min-width: 768px) 31vw, 50vw"
          className="w-full"
        />
        <div className="demo-status" aria-hidden>
          9:41
          <Signal className="ml-auto" />
          <Wifi />
          <BatteryFull />
        </div>
        <div className="demo-screen" lang={language}>
          <div className="text-center">
            <CloudSun aria-hidden className="mx-auto text-orange-600" />
            <strong>Café Nube</strong>
            <p>
              <Roll variant="fade">
                {english ? "Specialty coffee" : "Café de especialidad"}
              </Roll>
            </p>
          </div>
          <Image
            src={latte}
            alt=""
            preload
            sizes="(min-width: 1024px) 267px, (min-width: 768px) 26vw, 42vw"
          />
          <div className="demo-item">
            <div className="flex justify-between font-semibold">
              <Roll variant="fade">
                {english ? "Iced latte" : "Latte frío"}
              </Roll>
              <span
                className="text-orange-700 tabular-nums"
                aria-live={isPlaying ? "off" : "polite"}
              >
                <span className="sr-only">
                  {english ? "Published price: " : "Precio publicado: "}
                </span>
                <Count value={published} format={formatPrice} duration={550} />
              </span>
            </div>
            <p>
              <Roll variant="fade">
                {english ? "Espresso, milk and ice" : "Espresso, leche y hielo"}
              </Roll>
            </p>
          </div>
          <div
            className="demo-item flex justify-between border-y border-stone-200
              font-medium"
          >
            Cold brew <span className="tabular-nums">$55</span>
          </div>
          <div className="demo-categories">
            <span>
              <Roll variant="fade">{english ? "Coffee" : "Cafés"}</Roll>
            </span>
            <span>
              <Roll variant="fade">{english ? "Tea" : "Tés"}</Roll>
            </span>
            <span>
              <Roll variant="fade">{english ? "Desserts" : "Postres"}</Roll>
            </span>
          </div>
        </div>
        <svg
          aria-hidden
          className="demo-connector"
          viewBox="0 0 100 180"
          fill="none"
        >
          <path
            d="M2 3C52 3 60 177 96 177"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <circle cx="96" cy="177" r="3" fill="currentColor" />
        </svg>
      </div>
      <a
        className="demo-widget demo-qr"
        href={exampleUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escanea el menú o abre el menú de ejemplo"
      >
        <QRCode
          id="hero-menu-qr"
          value={exampleUrl}
          size={148}
          quietZone={16}
          ecLevel="H"
          logoImage="/logo-bistro.svg"
          logoWidth={28}
          logoPadding={3}
          removeQrCodeBehindLogo
          style={{ width: "100%", height: "auto" }}
        />
        <span>Escanea el menú</span>
      </a>
      <div
        className="demo-widget demo-language"
        role="group"
        aria-label="Idioma del menú"
      >
        <Languages aria-hidden className="mx-2 hidden size-5 md:block" />
        <div className="demo-seg">
          {(["es", "en"] as const).map(locale => (
            <button
              type="button"
              key={locale}
              aria-pressed={language === locale}
              onClick={() => setLanguage(locale)}
              {...demo(locale)}
              className="relative flex-1 rounded-full px-3 py-2 font-medium
                transition-colors aria-pressed:text-orange-700 lg:px-5"
            >
              {language === locale && (
                <motion.span
                  layoutId="demo-lang-thumb"
                  aria-hidden
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 32
                  }}
                  className="demo-seg-thumb"
                />
              )}
              <span className="relative z-10">
                {locale === "es" ? "Español" : "Inglés"}
              </span>
            </button>
          ))}
        </div>
      </div>
      {isPlaying && (
        <Cursor
          cursorRef={cursorRef}
          style="large"
          kind={cue ? "hand" : "pointer"}
        />
      )}
    </figure>
  )
}

type DemoTarget = "minus" | "plus" | "publish" | "en" | "es"

// One loop leaves price, published price and language where it started.
const demoScript: [DemoTarget, number][] = [
  ["publish", 1500],
  ["plus", 350],
  ["plus", 700],
  ["publish", 1500],
  ["en", 2000],
  ["es", 1200],
  ["minus", 350],
  ["minus", 700]
]

/** Plays the demo controls by themselves until the visitor takes over. */
function useAutoplay(actions: Record<DemoTarget, () => void>) {
  const figure = useRef<HTMLElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const inView = useInView(figure, { amount: 0.4 })
  const reduceMotion = useReducedMotion()
  const [stopped, setStopped] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [cue, setCue] = useState<DemoTarget | null>(null)
  const [pressed, setPressed] = useState(false)
  const step = useRef(0)
  const act = useRef(actions)
  useEffect(() => {
    act.current = actions
  })

  const isPlaying = !stopped && !reduceMotion
  const running = isPlaying && inView && !hovered

  useEffect(() => {
    const node = cursorRef.current
    if (!node) return
    node.dataset.pressed = pressed ? "true" : "false"
  }, [pressed])

  useEffect(() => {
    if (!running) return
    let cancelled = false
    const timers = new Set<ReturnType<typeof setTimeout>>()
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const id = setTimeout(() => {
          timers.delete(id)
          if (cancelled) reject(new Error("cancelled"))
          else resolve()
        }, ms)
        timers.add(id)
      })

    const pointOf = (target: DemoTarget) => {
      const root = figure.current
      const el = root?.querySelector<HTMLElement>(`[data-demo="${target}"]`)
      if (!root || !el) return null
      const box = root.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      return {
        x: rect.left - box.left + rect.width * 0.55,
        y: rect.top - box.top + rect.height * 0.55
      }
    }

    const moveTo = (target: DemoTarget) => {
      const pt = pointOf(target)
      const node = cursorRef.current
      if (!pt || !node) return null
      node.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0)`
      return pt
    }

    const play = async () => {
      await wait(step.current === 0 ? 900 : 400)
      for (;;) {
        const [target, rest] = demoScript[step.current] ?? demoScript[0]!
        const pt = moveTo(target)
        setCue(target)
        await wait(650)
        setPressed(true)
        if (pt && figure.current) ripple(figure.current, pt)
        act.current[target]()
        await wait(170)
        setPressed(false)
        await wait(rest)
        step.current = (step.current + 1) % demoScript.length
      }
    }

    play().catch(() => {})
    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
      setPressed(false)
    }
  }, [running])

  const stop = () => {
    if (stopped) return
    setStopped(true)
    setCue(null)
    setPressed(false)
  }

  return {
    figure,
    cursorRef,
    cue: isPlaying ? cue : null,
    pressed,
    isPlaying,
    stop,
    pause: setHovered
  }
}
