import type { CSSProperties } from "react"
import { Rocket, ShoppingBag, Store } from "lucide-react"

import Features from "@/components/flare-ui/features-horizontal"
import { HowItWorksShare } from "@/components/marketing/how-it-works-qr"
import TitleSection from "@/components/marketing/title-section"

const data = [
  {
    id: 1,
    title: "Registra tu negocio",
    content:
      "Agrega el nombre, tus horarios y tus redes sociales para que tus clientes sepan cuándo y dónde encontrarte.",
    image: "/configuration.png",
    icon: <Store className="size-6" />
  },
  {
    id: 2,
    title: "Sube tus platillos y precios",
    content:
      "Agrega cada producto con su precio, descripción y foto, o impórtalos desde una foto de tu menú actual.",
    image: "/products.png",
    icon: <ShoppingBag className="size-6" />
  },
  {
    id: 3,
    title: "Descarga tu QR y compártelo",
    content:
      "Ajusta los colores de tu negocio, publica tu menú y compártelo con un enlace o un código QR impreso.",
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
        title="Tu menú listo en 3 pasos"
        tagline="Crea tu cuenta, sube tus platillos y comparte tu QR en el mostrador, tus mesas o por WhatsApp."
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
