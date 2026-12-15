"use client"

import { useRef } from "react"
import { useInView } from "motion/react"
import Image from "next/image"

import TitleSection from "@/components/marketing/title-section"
import editor from "../../../public/editor-dark.png"

export default function EditorPreview() {
  const preview = useRef<HTMLDivElement>(null)
  const visible = useInView(preview, { once: true, amount: 0.4 })

  return (
    <section
      id="editor-preview"
      className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-16"
    >
      <TitleSection
        title="Mira lo que verá cada mesa"
        tagline="Ajusta precios, fotos y categorías en el editor. Elige los colores de tu restaurante y revisa la vista previa antes de publicar."
      />
      <div ref={preview} className="mt-10">
        <a
          href={editor.src}
          target="_blank"
          rel="noopener noreferrer"
          data-visible={visible}
          className="morning-editor block overflow-hidden rounded-xl shadow-2xl
            shadow-orange-950/25 dark:shadow-black/50"
        >
          <Image
            src={editor}
            sizes="(min-width: 1152px) 1088px, 95vw"
            alt="Ampliar captura del editor de Biztro con la vista previa del menú entre las categorías y los ajustes de diseño"
          />
        </a>
      </div>
    </section>
  )
}
