import Link from "next/link"

import Footer from "@/components/marketing/footer"
import Navbar from "@/components/marketing/nav-bar"
import { Button } from "@/components/ui/button"
import { allo } from "@/app/fonts/allo"

export default function NotFound() {
  return (
    <div className={`${allo.variable} morning flex min-h-dvh w-full flex-col`}>
      <Navbar />
      <div
        className="flex grow flex-col items-center justify-center gap-6 px-4
          py-12 sm:gap-12"
      >
        <h1
          className="font-display text-6xl font-semibold text-gray-800
            slashed-zero sm:text-8xl dark:text-gray-200"
        >
          404
        </h1>
        <div className="space-y-2 text-center text-gray-500">
          <h2 className="text-2xl font-semibold sm:text-3xl">
            Página no encontrada
          </h2>
          <p>No encontramos la página que estas buscando.</p>
        </div>
        <Link href="/" prefetch={false}>
          <Button>Volver al inicio</Button>
        </Link>
      </div>
      <div className="w-full">
        <Footer />
      </div>
    </div>
  )
}
