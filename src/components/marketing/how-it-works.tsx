import type { CSSProperties } from "react"
import { Rocket, ShoppingBag, Store } from "lucide-react"

import Features from "@/components/flare-ui/features-horizontal"
import { HowItWorksShare } from "@/components/marketing/how-it-works-qr"
import TitleSection from "@/components/marketing/title-section"

const data = [
  {
    id: 1,
    title: "Configura tu negocio",
    content:
      "Agrega el nombre de tu negocio, tus horarios y tus redes sociales. Biztro organiza la información por ti.",
    image: "/configuration.png",
    icon: <Store className="size-6" />
  },
  {
    id: 2,
    title: "Agrega tus productos",
    content:
      "Añade tus productos con descripción, precio e imagen para dejar tu menú listo en pocos minutos.",
    image: "/products.png",
    icon: <ShoppingBag className="size-6" />
  },
  {
    id: 3,
    title: "Personaliza y publica",
    content:
      "Ajusta el diseño en el editor, publica tu menú y compártelo con un enlace o un código QR.",
    image: "/editor.png",
    icon: <Rocket className="size-6" />
  }
]

export default function Component() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32"
      style={{ "--primary": "oklch(64.6% 0.222 41.116)" } as CSSProperties}
    >
      <TitleSection
        align="left"
        title="Publica tu menú en 3 pasos."
        tagline="Configura tu negocio, agrega tus productos y comparte tu menú. Sin instalaciones ni conocimientos técnicos."
        className="mb-10 sm:mb-14"
      />
      <Features
        collapseDelay={6000}
        data={data}
        linePosition="bottom"
        stepLabel="Paso"
      />

      <div className="mt-20 sm:mt-28">
        <HowItWorksShare />
      </div>
    </section>
  )
}
