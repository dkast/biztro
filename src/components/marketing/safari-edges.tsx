"use client"

import { useEffect, useRef } from "react"
import { frame } from "motion/react"

import { isClosingLineAtNav, isOverNight } from "@/components/marketing/nav-bar"

type Rgba = [number, number, number, number]

/**
 * Mobile Safari tints its status bar and toolbar from thin fixed strips at the
 * viewport edges. These follow the color at each edge of the landing or the blog
 * while scrolling. https://joshpuckett.me/seamless-mobile-safari
 */
export default function SafariEdges({ blog = false }: { blog?: boolean }) {
  const topRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const top = topRef.current
    const bottom = bottomRef.current
    const root = top?.parentElement
    const context = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true })
    if (!top || !bottom || !root || !context) return

    const html = document.documentElement
    const themeColor = document.createElement("meta")
    themeColor.name = "theme-color"
    document.head.append(themeColor)
    const sample = createSampler(root, context)

    const paint = () => {
      const page = sample.page()
      // A solid navbar owns the top edge: page colored outside the night
      // scenes, dark from the landing's closing line on.
      let topColor = page
      if (!blog && isClosingLineAtNav()) {
        topColor = sample.dusk()
      } else if (isOverNight(window.scrollY, blog)) {
        topColor = sample.at(top.getBoundingClientRect().bottom)
      }
      const topCss = toCss(topColor)
      const bottomCss = toCss(sample.at(bottom.getBoundingClientRect().top))

      top.style.backgroundColor = topCss
      bottom.style.backgroundColor = bottomCss
      html.style.backgroundColor = topCss
      document.body.style.backgroundColor = bottomCss
      themeColor.content = topCss
    }
    // Runs after Motion has moved the closing scene for this frame.
    const schedule = () => {
      frame.postRender(paint)
    }

    const themeObserver = new MutationObserver(schedule)
    themeObserver.observe(html, { attributeFilter: ["class"] })
    const sizeObserver = new ResizeObserver(schedule)
    sizeObserver.observe(root)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    window.addEventListener("pageshow", schedule)
    schedule()

    return () => {
      themeObserver.disconnect()
      sizeObserver.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      window.removeEventListener("pageshow", schedule)
      // Queued behind any pending paint so it can't restore the colors again.
      frame.postRender(() => {
        themeColor.remove()
        html.style.backgroundColor = ""
        document.body.style.backgroundColor = ""
      })
    }
  }, [blog])

  return (
    <>
      {/* Only 5px show, the least Safari needs to pick up a color. Safari checks
          just the topmost layer at each edge, so they must sit above idle
          full-screen overlays: glimm's (z 9999) and, in dev, Agentation's
          (z 99998). */}
      <div
        ref={topRef}
        data-safari-edge
        aria-hidden
        className="pointer-events-none fixed inset-x-0 -top-1.75 z-100000 h-3"
      />
      <div
        ref={bottomRef}
        data-safari-edge
        aria-hidden
        className="pointer-events-none fixed inset-x-0 -bottom-1.75 z-100000
          h-3"
      />
    </>
  )
}

function createSampler(root: Element, context: CanvasRenderingContext2D) {
  const cache = new Map<string, Rgba>()

  // The canvas resolves any CSS color syntax (oklch, color-mix output) to sRGB.
  const parse = (color: string): Rgba => {
    let rgba = cache.get(color)
    if (!rgba) {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      const [r = 0, g = 0, b = 0, a = 0] = context.getImageData(0, 0, 1, 1).data
      rgba = [r, g, b, a / 255]
      cache.set(color, rgba)
    }
    return rgba
  }

  // Color at `t` (0 to 1) along a computed linear or radial gradient. `length`
  // is the gradient's size in px, needed only for stops such as
  // `calc(100% - 176px)`.
  const gradient = (image: string, t: number, length = 0): Rgba => {
    const args = splitArguments(image)
    if (/^(to |circle|ellipse)| at |deg$/.test(args[0] ?? "")) args.shift()
    const stops = args.map((arg, index) => {
      const position = /\s(calc\(.+\)|-?[\d.]+(?:%|px))$/.exec(arg)
      return {
        color: parse(position ? arg.slice(0, position.index) : arg),
        at: position
          ? stopPosition(position[1] ?? "", length)
          : index / Math.max(args.length - 1, 1)
      }
    })
    const next = stops.findIndex(stop => stop.at >= t)
    const to = stops[next === -1 ? stops.length - 1 : next]
    const from = stops[next > 0 ? next - 1 : 0]
    if (!to || !from) return [0, 0, 0, 0]
    if (next <= 0 || to.at === from.at) return to.color
    return mix(from.color, to.color, (t - from.at) / (to.at - from.at))
  }

  const find = (selector: string, y: number) => {
    for (const element of root.querySelectorAll(selector)) {
      const rect = element.getBoundingClientRect()
      if (y >= rect.top && y <= rect.bottom) return { element, rect }
    }
  }

  const page = () => parse(getComputedStyle(root).backgroundColor)
  const dusk = () => parse(getComputedStyle(root).getPropertyValue("--dusk-0"))

  const at = (y: number): Rgba => {
    const base = page()

    const linear = find(
      ".hero-dusk, .closing-static, .blog-sunset .blog-sky",
      y
    )
    if (linear) {
      const { backgroundImage } = getComputedStyle(linear.element)
      const { top, height } = linear.rect
      return over(gradient(backgroundImage, (y - top) / height, height), base)
    }

    const seam = find(".dusk-seam", y)
    if (seam) {
      const before = getComputedStyle(seam.element, "::before")
      const height = Number.parseFloat(before.height)
      if (y < seam.rect.top + height) {
        return gradient(before.backgroundImage, (y - seam.rect.top) / height)
      }
      if (y > seam.rect.bottom - height) {
        const after = getComputedStyle(seam.element, "::after")
        return gradient(after.backgroundImage, (seam.rect.bottom - y) / height)
      }
      return parse(
        getComputedStyle(seam.element).getPropertyValue("--dusk-seam-bg")
      )
    }

    if (find(".closing-flood", y)) {
      let color = base
      const sun = find(".closing-sun", y)
      if (sun) {
        const radius = sun.rect.width / 2
        const distance = Math.abs(y - (sun.rect.top + sun.rect.height / 2))
        if (distance <= radius) {
          const { backgroundImage } = getComputedStyle(sun.element)
          const t = distance / (radius * Math.SQRT2)
          color = over(gradient(backgroundImage, t), color)
        }
      }
      const night = find(".closing-night", y)
      if (night) {
        const { backgroundImage } = getComputedStyle(night.element)
        const t = (y - night.rect.top) / night.rect.height
        color = over(gradient(backgroundImage, t), color)
      }
      return color
    }

    const footer = find(".landing-footer", y)
    if (footer) {
      let color = parse(getComputedStyle(footer.element).backgroundColor)
      const glow = find(".footer-glow", y)
      if (glow) {
        // The glow fades sideways too, so match it a quarter of the way in.
        const t = Math.hypot(
          0.25 / 0.7,
          (glow.rect.bottom - y) / glow.rect.height
        )
        const { backgroundImage } = getComputedStyle(glow.element)
        color = over(gradient(backgroundImage, t), color)
      }
      return color
    }

    return base
  }

  return { at, dusk, page }
}

// `41%`, `12px` or a computed `calc(41% - 72px)` as a fraction of `length`.
function stopPosition(position: string, length: number) {
  let at = 0
  for (const [, minus, value, unit] of position.matchAll(
    /(- )?(-?[\d.]+)(%|px)/g
  )) {
    const term = unit === "%" ? Number(value) / 100 : Number(value) / length
    at += minus ? -term : term
  }
  return at
}

// Splits `gradient(a, rgb(1, 2, 3) 10%, b)` at its top-level commas.
function splitArguments(image: string) {
  const body = image.slice(image.indexOf("(") + 1, image.lastIndexOf(")"))
  const args: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < body.length; index++) {
    if (body[index] === "(") depth++
    else if (body[index] === ")") depth--
    else if (body[index] === "," && depth === 0) {
      args.push(body.slice(start, index).trim())
      start = index + 1
    }
  }
  args.push(body.slice(start).trim())
  return args
}

// Premultiplied interpolation, matching how CSS gradients blend transparency.
function mix(from: Rgba, to: Rgba, t: number): Rgba {
  const alpha = from[3] + (to[3] - from[3]) * t
  const channel = (i: 0 | 1 | 2) =>
    alpha === 0 ? 0 : (from[i] * from[3] * (1 - t) + to[i] * to[3] * t) / alpha
  return [channel(0), channel(1), channel(2), alpha]
}

function over(color: Rgba, base: Rgba): Rgba {
  const channel = (i: 0 | 1 | 2) =>
    color[i] * color[3] + base[i] * (1 - color[3])
  return [channel(0), channel(1), channel(2), 1]
}

function toCss([r, g, b]: Rgba) {
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}
