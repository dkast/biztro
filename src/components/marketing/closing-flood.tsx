"use client"

import { useRef } from "react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionStyle
} from "motion/react"

const line = "Tu menú, tu cocina y tu caja, por fin en orden."

export default function ClosingFlood() {
  const scene = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  // The sun rises and floods the page, then night closes in from the top so
  // the scene ends on the footer's color.
  const { scrollYProgress } = useScroll({
    target: scene,
    offset: ["start end", "end end"]
  })
  const sunScale = useTransform(scrollYProgress, [0.2, 0.72], [0.12, 2.8])
  const sunY = useTransform(scrollYProgress, [0.2, 0.72], ["45%", "0%"])
  const nightY = useTransform(scrollYProgress, [0.62, 1], ["-100%", "0%"])
  const ink = useTransform(
    scrollYProgress,
    [0.38, 0.46, 0.54],
    ["#140a05", "#431407", "#fff7ed"]
  )

  if (reduceMotion)
    return (
      <div className="closing-static grid min-h-svh place-items-center px-6">
        <p className="closing-line text-orange-50">{line}</p>
      </div>
    )

  return (
    <div ref={scene} className="closing-flood">
      {/* lvh, not svh: Safari's toolbar shrinks on scroll, and a shorter stage
          would show the page color under the scene. */}
      <div
        className="sticky top-0 grid h-lvh place-items-center overflow-hidden"
      >
        <motion.div
          aria-hidden
          className="closing-sun"
          style={{ scale: sunScale, y: sunY }}
        />
        <motion.p
          className="closing-line closing-ink relative z-10 px-6"
          style={{ "--closing-ink": ink } as MotionStyle}
        >
          {line}
        </motion.p>
        <motion.div
          aria-hidden
          className="closing-night"
          style={{ y: nightY }}
        />
      </div>
    </div>
  )
}
