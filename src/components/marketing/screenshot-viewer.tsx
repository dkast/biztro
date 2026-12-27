"use client"

import * as Lightbox from "@ramka/react/lightbox"
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react"
import Image from "next/image"

import { allo } from "@/app/fonts/allo"
import { cn } from "@/lib/utils"

export type Screenshot = {
  itemId: string
  src: string
  title: string
}

const control = `flex size-11 items-center justify-center rounded-full
  bg-orange-50/10 text-orange-50 transition-colors select-none touch-manipulation
  hover:bg-orange-50/20 focus-visible:outline-2 focus-visible:outline-orange-50
  active:bg-orange-50/25 data-disabled:opacity-40`

/** Fullscreen viewer for the triggers inside the surrounding `Lightbox.Root`. */
export default function ScreenshotViewer({
  screenshots
}: {
  screenshots: Screenshot[]
}) {
  return (
    // The portal mounts on <body>, outside the page wrapper that loads Allo.
    <Lightbox.Portal className={allo.variable}>
      <Lightbox.Backdrop className="viewer-backdrop fixed inset-0 z-10000" />
      <Lightbox.Content
        aria-label="Capturas de Biztro"
        className="viewer-content fixed inset-0 z-10000 flex flex-col
          text-orange-50"
      >
        <Lightbox.Slides
          aria-label="Capturas"
          aria-roledescription="carrusel"
          className="min-h-0 flex-1 scrollbar-none"
        >
          {screenshots.map((screenshot, index) => (
            <Lightbox.Slide
              key={screenshot.itemId}
              className="h-full min-w-full basis-full px-2 py-20 md:px-20"
            >
              <Lightbox.Item
                index={index}
                itemId={screenshot.itemId}
                caption={screenshot.title}
                aria-roledescription="diapositiva"
                aria-label={`${index + 1} de ${screenshots.length}`}
              >
                <Lightbox.Zoom>
                  <Lightbox.Media
                    width={2978}
                    height={1628}
                    className="overflow-hidden rounded-lg"
                  >
                    {/* Wider than the screen so pinch zoom stays sharp. */}
                    <Image
                      src={screenshot.src}
                      alt={screenshot.title}
                      width={2978}
                      height={1628}
                      sizes="(max-width: 768px) 300vw, 100vw"
                      loading="eager"
                      draggable={false}
                    />
                  </Lightbox.Media>
                </Lightbox.Zoom>
              </Lightbox.Item>
            </Lightbox.Slide>
          ))}
        </Lightbox.Slides>

        <div className="absolute inset-x-3 top-3 flex items-center gap-2">
          <Lightbox.Counter className="mr-auto px-2 text-sm tabular-nums" />
          <Lightbox.ZoomOut aria-label="Alejar" className={control}>
            <ZoomOut className="size-5" />
          </Lightbox.ZoomOut>
          <Lightbox.ZoomIn aria-label="Acercar" className={control}>
            <ZoomIn className="size-5" />
          </Lightbox.ZoomIn>
          <Lightbox.Close aria-label="Cerrar" className={control}>
            <X className="size-5" />
          </Lightbox.Close>
        </div>

        {/* Touch screens swipe instead. */}
        <Lightbox.Previous
          aria-label="Imagen anterior"
          className={cn(control, "absolute top-1/2 left-4 max-md:hidden")}
        >
          <ChevronLeft className="size-5" />
        </Lightbox.Previous>
        <Lightbox.Next
          aria-label="Imagen siguiente"
          className={cn(control, "absolute top-1/2 right-4 max-md:hidden")}
        >
          <ChevronRight className="size-5" />
        </Lightbox.Next>

        <Lightbox.Caption
          className="absolute inset-x-4 bottom-6 text-center text-sm font-medium
            text-balance"
        />
      </Lightbox.Content>
    </Lightbox.Portal>
  )
}
