"use client"

import { useState } from "react"
import { Check, Minus, Plus } from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import latte from "./assets/latte.webp"
import phone from "./assets/phone.webp"

export function MenuDemo() {
  const [price, setPrice] = useState(65)
  const [published, setPublished] = useState(60)
  const saved = price === published

  return (
    <figure
      className="menu-demo"
      aria-label="Demo interactiva de un menú de ejemplo"
    >
      <Image
        src={phone}
        alt=""
        preload
        sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 95vw"
        className="w-full rounded-3xl"
      />
      <div className="demo-screen">
        <strong>Café Nube</strong>
        <Image
          src={latte}
          alt="Latte frío"
          preload
          sizes="(min-width: 768px) 185px, 32vw"
        />
        <div className="flex items-center justify-between font-bold">
          Latte frío
          <span className="text-orange-700" aria-live="polite">
            <span className="sr-only">Precio publicado: </span>${published}
          </span>
        </div>
        <p>Espresso, leche y hielo</p>
        <div
          className="flex justify-between border-t border-stone-200 pt-2
            font-bold"
        >
          Cold brew <span>$55</span>
        </div>
      </div>
      <figcaption className="demo-controls">
        <span className="font-bold">Demo del editor</span>
        <span>Precio del latte frío</span>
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
          className="w-full rounded-full bg-orange-700 px-1 text-white
            hover:bg-orange-800 disabled:bg-green-800 disabled:opacity-100"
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
    </figure>
  )
}
