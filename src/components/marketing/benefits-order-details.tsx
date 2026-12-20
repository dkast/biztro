"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export function BenefitsOrderDetails() {
  const [isOpen, setIsOpen] = useState(false)
  const reduceMotion = useReducedMotion()

  return (
    <div className="mt-8">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="benefits-order-steps"
        onClick={() => setIsOpen(open => !open)}
        className="inline-flex cursor-pointer items-center gap-1.5 font-medium
          underline underline-offset-4 transition-colors hover:text-orange-700"
      >
        <span>Seguir este pedido</span>
        <ChevronDown
          aria-hidden
          className={`size-4 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="benefits-order-steps"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="overflow-hidden"
          >
            <ol className="list-decimal space-y-3 pt-4 pl-5 text-sm">
              <li>
                <strong>En cocina.</strong> El equipo prepara la pizza y las
                bebidas.
              </li>
              <li>
                <strong>Lista para entregar.</strong> Cocina marca la orden como
                lista.
              </li>
              <li>
                <strong>Venta cobrada.</strong> Al cierre, revisa el pago de
                $260.
              </li>
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
