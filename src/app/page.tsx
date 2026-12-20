"use cache"

import type { Metadata } from "next"
import { cacheLife } from "next/cache"
import localFont from "next/font/local"

import AIFeatures from "@/components/marketing/ai-features"
import Benefits from "@/components/marketing/benefits"
import FeaturesBento from "@/components/marketing/bento-features"
import ClosingFlood from "@/components/marketing/closing-flood"
import EditorPreview from "@/components/marketing/editor-preview"
import Faq from "@/components/marketing/faq"
import Hero from "@/components/marketing/hero"
import HowItWorks from "@/components/marketing/how-it-works"
import LandingFooter from "@/components/marketing/landing-footer"
import Navbar from "@/components/marketing/nav-bar"
import Pricing from "@/components/marketing/pricing"

const allo = localFont({
  src: "./fonts/allo/AlloVariable.woff2",
  weight: "100 900",
  variable: "--font-allo"
})

export const instant = false

export const metadata: Metadata = {
  title: "Biztro | Menú QR, ventas y cocina para tu restaurante",
  description:
    "Publica tu menú digital y actualiza precios sin reimprimir el QR. Con Biztro también puedes gestionar pedidos en cocina y consultar tus ventas.",
  keywords:
    "menú digital, menú QR, restaurante, cafetería, carta digital, menú online"
}

// skipcq: JS-0116
export default async function Page() {
  cacheLife("weeks")
  return (
    <div
      className={`${allo.variable} morning relative bg-orange-50
        dark:bg-taupe-950`}
    >
      <Navbar showLinks />
      <main>
        <Hero />
        <EditorPreview />
        <FeaturesBento />
        <AIFeatures />
        <HowItWorks />
        <Benefits />
        <Pricing />
        <Faq />
        <ClosingFlood />
      </main>
      <LandingFooter />
    </div>
  )
}
