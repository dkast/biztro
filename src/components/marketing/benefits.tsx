import { ChefHat, ReceiptText } from "lucide-react"

import TitleSection from "@/components/marketing/title-section"

export default function Benefits() {
  return (
    <section
      id="benefits"
      className="bg-stone-900 px-5 py-20 text-orange-50 sm:px-8 sm:py-28"
    >
      <div
        className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2
          lg:gap-20"
      >
        <div>
          <TitleSection
            title="¿Y después de tomar el pedido?"
            align="left"
            inverted
          />
          <p className="mt-5 text-lg text-orange-100">
            Ventas y cocina ya están disponibles en Biztro.
          </p>
          <h3 className="mt-9 flex items-center gap-3 text-xl font-semibold">
            <ChefHat aria-hidden /> Pantalla de cocina (KDS)
          </h3>
          <p className="mt-2 leading-relaxed text-stone-200">
            El equipo consulta las comandas pendientes y marca las que ya están
            listas para entregar.
          </p>
          <h3 className="mt-7 flex items-center gap-3 text-xl font-semibold">
            <ReceiptText aria-hidden /> Ventas y cierre de caja
          </h3>
          <p className="mt-2 leading-relaxed text-stone-200">
            Revisa las transacciones del turno, identifica las cuentas por
            cobrar y haz el cierre de ventas.
          </p>
        </div>
        <figure className="mx-auto w-full max-w-md">
          <div
            className="rounded-xl bg-orange-50 p-6 text-stone-950 shadow-xl
              sm:p-9"
          >
            <div
              className="flex items-baseline justify-between border-b
                border-dashed border-stone-400 pb-5"
            >
              <span className="font-display text-3xl font-semibold">
                Mesa 4
              </span>
              <span>Orden #18</span>
            </div>
            <p className="mt-6 flex justify-between gap-4">
              1 Pizza margarita <span>$180</span>
            </p>
            <p className="mt-3 flex justify-between gap-4">
              2 Limonadas <span>$80</span>
            </p>
            <p
              className="mt-6 flex justify-between border-t border-dashed
                border-stone-400 pt-5 text-xl font-semibold"
            >
              Total <span>$260</span>
            </p>
            <details className="mt-8">
              <summary
                className="cursor-pointer font-medium underline
                  underline-offset-4"
              >
                Seguir este pedido
              </summary>
              <ol
                className="motion-safe:animate-in motion-safe:fade-in mt-4
                  list-decimal space-y-3 pl-5 text-sm motion-safe:duration-200"
              >
                <li>
                  <strong>En cocina.</strong> El equipo prepara la pizza y las
                  bebidas.
                </li>
                <li>
                  <strong>Lista para entregar.</strong> Cocina marca la orden
                  como lista.
                </li>
                <li>
                  <strong>Venta cobrada.</strong> Al cierre, revisa el pago de
                  $260.
                </li>
              </ol>
            </details>
          </div>
          <figcaption className="mt-4 text-center text-sm text-stone-300">
            Ejemplo de una orden en pesos mexicanos
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
