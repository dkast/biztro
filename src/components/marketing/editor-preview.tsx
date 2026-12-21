"use client"

import { useRef } from "react"
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from "motion/react"
import Image from "next/image"

import TitleSection from "@/components/marketing/title-section"
import editor from "../../../public/editor-dark.png"

export default function EditorPreview() {
  const preview = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  // The window lies back and stands up as it scrolls into place.
  const { scrollYProgress } = useScroll({
    target: preview,
    offset: ["start end", "start 0.2"]
  })
  const progress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 40,
    restDelta: 0.001
  })
  const rotateX = useTransform(progress, [0, 1], [26, 0])
  const scale = useTransform(progress, [0, 1], [0.86, 1])
  const y = useTransform(progress, [0, 1], [48, 0])

  return (
    <section
      id="editor-preview"
      className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-16"
    >
      <TitleSection
        title="Mira cómo lo verán tus clientes"
        tagline="Cambia precios, fotos y categorías desde un solo lugar. Ajusta los colores de tu negocio y revisa cómo queda antes de publicar."
      />
      <div ref={preview} className="mt-10 perspective-distant">
        <motion.a
          href={editor.src}
          target="_blank"
          rel="noopener noreferrer"
          style={
            reduceMotion
              ? undefined
              : { rotateX, scale, y, transformOrigin: "50% 0%" }
          }
          className="block overflow-hidden rounded-xl shadow-2xl
            shadow-orange-950/25 will-change-transform dark:shadow-black/50"
        >
          <Image
            src={editor}
            sizes="(min-width: 1152px) 1088px, 95vw"
            alt="Ampliar captura del editor de Biztro con la vista previa del menú entre las categorías y los ajustes de diseño"
          />
        </motion.a>
      </div>
    </section>
  )
}
