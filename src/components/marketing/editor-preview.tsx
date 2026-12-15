import Image from "next/image"

import TitleSection from "@/components/marketing/title-section"
import editor from "../../../public/editor-light.png"

export default function EditorPreview() {
  return (
    <section
      id="editor-preview"
      className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-28"
    >
      <TitleSection
        title="Mira lo que verá cada mesa"
        tagline="Ajusta precios, fotos y categorías en el editor. Elige los colores de tu restaurante y revisa la vista previa antes de publicar."
      />
      <a
        href={editor.src}
        target="_blank"
        rel="noopener noreferrer"
        className="morning-editor mt-10 block overflow-hidden rounded-xl
          shadow-2xl"
      >
        <Image
          src={editor}
          sizes="(min-width: 1152px) 1088px, 95vw"
          alt="Ampliar captura del editor de Biztro con la vista previa del menú entre las categorías y los ajustes de diseño"
        />
      </a>
    </section>
  )
}
