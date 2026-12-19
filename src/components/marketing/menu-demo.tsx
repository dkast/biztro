"use client"

import { useState } from "react"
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
import Image from "next/image"

import { Button } from "@/components/ui/button"
import latte from "./assets/latte.webp"
import phone from "./assets/phone-frame.webp"

export function MenuDemo({ exampleUrl }: { exampleUrl: string }) {
  const [price, setPrice] = useState(65)
  const [published, setPublished] = useState(60)
  const [language, setLanguage] = useState<"es" | "en">("es")
  const english = language === "en"
  const saved = price === published

  return (
    <figure
      className="menu-demo"
      aria-label="Demo interactiva de un menú de ejemplo"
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
            disabled={price <= 5}
            onClick={() => setPrice(price - 5)}
          >
            <Minus />
          </Button>
          <output>${price}</output>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Subir precio 5 pesos"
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
          className="w-full rounded-xl bg-orange-600 px-1 font-semibold
            text-white hover:bg-orange-700 disabled:bg-green-800
            disabled:opacity-100 lg:h-12 lg:text-base"
        >
          {saved ? (
            <>
              <Check /> Publicado
            </>
          ) : (
            "Publicar"
          )}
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
            <p>{english ? "Specialty coffee" : "Café de especialidad"}</p>
          </div>
          <Image
            src={latte}
            alt=""
            preload
            sizes="(min-width: 1024px) 267px, (min-width: 768px) 26vw, 42vw"
          />
          <div className="demo-item">
            <div className="flex justify-between font-semibold">
              {english ? "Iced latte" : "Latte frío"}
              <span className="text-orange-700" aria-live="polite">
                <span className="sr-only">
                  {english ? "Published price: " : "Precio publicado: "}
                </span>
                ${published}
              </span>
            </div>
            <p>
              {english ? "Espresso, milk and ice" : "Espresso, leche y hielo"}
            </p>
          </div>
          <div
            className="demo-item flex justify-between border-y border-stone-200
              font-medium"
          >
            Cold brew <span>$55</span>
          </div>
          <div className="demo-categories">
            <span>{english ? "Coffee" : "Cafés"}</span>
            <span>{english ? "Tea" : "Tés"}</span>
            <span>{english ? "Desserts" : "Postres"}</span>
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
        <div className="flex rounded-full bg-stone-100 p-1">
          {(["es", "en"] as const).map(locale => (
            <button
              type="button"
              key={locale}
              aria-pressed={language === locale}
              onClick={() => setLanguage(locale)}
              className="flex-1 rounded-full px-2 py-2 font-medium
                hover:bg-white aria-pressed:bg-white
                aria-pressed:text-orange-700 aria-pressed:shadow-sm lg:px-5"
            >
              {locale === "es" ? "Español" : "Inglés"}
            </button>
          ))}
        </div>
      </div>
    </figure>
  )
}
