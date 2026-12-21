"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { fade } from "torph"
import { blur } from "torph/plugins/blur"
import { TextMorph } from "torph/react"

import TitleSection from "@/components/marketing/title-section"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const pricingMorphPlugins = [blur(), fade()]

const marketingTiers = [
  {
    name: "Gratis",
    id: "tier-free",
    href: "#cta-banner",
    priceMonthly: "$0",
    priceYearly: "$0",
    description: "Ideal para empezar con tu primer menú QR.",
    features: [
      "Hasta 10 productos",
      "1 menú por negocio",
      "Personaliza el diseño",
      "Descargar código QR"
    ],
    featured: false,
    cta: "Solicitar acceso"
  },
  {
    name: "Pro",
    id: "tier-pro",
    href: "#cta-banner",
    priceMonthly: "$149",
    priceYearly: "$1,490",
    description:
      "Para cafeterías, fondas y restaurantes con carta completa o varios menús.",
    features: [
      "Productos ilimitados",
      "Menús ilimitados",
      "Personaliza el diseño",
      "Código QR personalizado",
      "Analítica básica de visitas (próximamente)",
      "Promociones y ofertas (próximamente)",
      "Soporte por correo electrónico"
    ],
    featured: true,
    cta: "Solicitar acceso Pro"
  }
]

export default function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">(
    "monthly"
  )
  const isYearly = billingPeriod === "yearly"

  return (
    <section id="pricing" className="relative isolate py-20 sm:py-28 lg:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-3 -z-10 transform-gpu overflow-hidden
          px-36 blur-3xl"
      >
        <div
          style={{
            clipPath:
              "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)"
          }}
          className="mx-auto aspect-1155/678 w-[72.1875rem] bg-linear-to-tr
            from-[#fef08a] to-[#fed7aa] opacity-30 dark:opacity-10"
        />
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center lg:max-w-4xl">
          <TitleSection
            title="Empieza gratis, crece a tu ritmo"
            className="mb-8"
          />
        </div>
        <div className="mx-auto mt-4 flex items-center justify-center">
          <Tabs
            defaultValue="monthly"
            value={billingPeriod}
            onValueChange={value =>
              setBillingPeriod(value as "monthly" | "yearly")
            }
            className="w-fit"
          >
            <TabsList
              className="grid w-full grid-cols-2 rounded-full bg-orange-200/50
                dark:bg-stone-800/50"
            >
              <TabsTrigger
                value="monthly"
                className="rounded-full data-[state=active]:bg-taupe-950
                  data-[state=active]:text-white"
              >
                Mensual
              </TabsTrigger>
              <TabsTrigger
                value="yearly"
                className="rounded-full data-[state=active]:bg-taupe-950
                  data-[state=active]:text-white"
              >
                Anual{" "}
                <span
                  className="ml-1 text-taupe-600 in-focus:text-white
                    dark:text-taupe-400"
                >
                  (-16%)
                </span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <p
          className="mx-auto mt-6 max-w-2xl text-center text-lg leading-8
            text-pretty text-taupe-700 dark:text-taupe-300"
        >
          Publica tu primer menú sin costo. Cambia a Pro cuando necesites más
          platillos o varios menús.
        </p>
        <div
          className="mx-auto mt-16 grid max-w-lg grid-cols-1 items-center
            gap-y-6 sm:mt-20 sm:gap-y-0 lg:max-w-4xl lg:grid-cols-2"
        >
          {marketingTiers.map((tier, tierIdx) => (
            <div
              key={tier.id}
              className={cn(
                tier.featured
                  ? `gradient-border-2 gradient-border-to-t
                    gradient-border-from-orange-500/60
                    gradient-border-to-orange-200/30 relative overflow-hidden
                    bg-taupe-950 shadow-2xl/30 dark:bg-taupe-900`
                  : `bg-white/75 ring-orange-200/80 sm:mx-8 lg:mx-0
                    dark:bg-taupe-900/20 dark:ring-taupe-700/30`,
                tier.featured
                  ? ""
                  : tierIdx === 0
                    ? `rounded-t-3xl ring-1 sm:rounded-b-none lg:rounded-tr-none
                      lg:rounded-bl-3xl`
                    : "sm:rounded-t-none lg:rounded-tr-3xl lg:rounded-bl-none",
                "rounded-3xl p-8 sm:p-10"
              )}
            >
              {tier.featured && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0
                    h-2/3 bg-linear-to-t from-orange-500/15 to-transparent"
                />
              )}
              <h3
                id={tier.id}
                className={cn(
                  tier.featured
                    ? "text-taupe-300"
                    : "text-taupe-950 dark:text-taupe-50",
                  "text-base leading-7 font-semibold"
                )}
              >
                {tier.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-x-2">
                <span
                  className={cn(
                    tier.featured
                      ? "text-white"
                      : "text-taupe-950 dark:text-taupe-50",
                    "text-5xl font-bold tracking-tight tabular-nums"
                  )}
                >
                  <TextMorph plugins={pricingMorphPlugins}>
                    {isYearly ? tier.priceYearly : tier.priceMonthly}
                  </TextMorph>
                </span>
                <span
                  className={cn(
                    tier.featured
                      ? "text-taupe-400"
                      : "text-taupe-600 dark:text-taupe-300",
                    "text-base"
                  )}
                >
                  <TextMorph plugins={pricingMorphPlugins}>
                    {isYearly ? "MXN/año" : "MXN/mes"}
                  </TextMorph>
                </span>
              </div>
              <div
                className={cn(
                  tier.featured
                    ? "text-taupe-100/80"
                    : "text-taupe-700 dark:text-taupe-300",
                  "mt-6 text-base leading-relaxed text-pretty"
                )}
              >
                {tier.description}
              </div>
              <ul
                className={cn(
                  tier.featured
                    ? "text-taupe-100/80"
                    : "text-taupe-700 dark:text-taupe-300",
                  "mt-8 space-y-3 text-sm leading-6 sm:mt-10"
                )}
              >
                {tier.features.map(feature => (
                  <li key={feature} className="flex gap-x-3">
                    <Check
                      aria-hidden="true"
                      className={cn(
                        tier.featured
                          ? "text-taupe-300"
                          : "text-taupe-500 dark:text-taupe-400",
                        "h-6 w-5 flex-none"
                      )}
                    />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={tier.href}
                aria-describedby={tier.id}
                className={cn(
                  tier.featured
                    ? `bg-orange-500 text-white shadow-xs shadow-orange-500/30
                      hover:bg-orange-400 focus-visible:outline-orange-500`
                    : `text-taupe-700 ring-1 ring-taupe-300 ring-inset
                      hover:ring-taupe-400 focus-visible:outline-taupe-600
                      dark:text-taupe-300 dark:ring-taupe-700/50
                      dark:hover:ring-taupe-600`,
                  `mt-8 block rounded-md px-3.5 py-2.5 text-center text-sm
                  font-semibold focus-visible:outline focus-visible:outline-2
                  focus-visible:outline-offset-2 sm:mt-10`
                )}
              >
                {tier.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
