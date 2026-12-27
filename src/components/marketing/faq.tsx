import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion"

const FAQ = [
  {
    question: "¿Qué es un menú QR?",
    answer: `Es un menú digital que tus clientes abren al apuntar la cámara de su teléfono a un código QR.`
  },
  {
    question: "¿Sirve para una cafetería, fonda o puesto de comida?",
    answer: `Sí. Puedes pegar el código QR en tu mostrador, carrito o mesas, o mandar el enlace por WhatsApp. Funciona igual para negocios pequeños y restaurantes con varias mesas.`
  },
  {
    question: "¿Cómo obtengo mi código QR?",
    answer: `Publicas tu menú en Biztro y descargas el código QR listo para imprimir en tarjetas, calcomanías o carteles.`
  },
  {
    question: "¿Si cambio un precio tengo que volver a imprimir el QR?",
    answer: `No. Cambias tus precios o platillos desde tu teléfono o computadora y el mismo código QR muestra el menú actualizado.`
  },
  {
    question: "¿Mis clientes tienen que descargar una app?",
    answer: `No. Al escanear el código con la cámara, el menú se abre directo en el navegador de su teléfono.`
  }
]

export default function Faq() {
  return (
    <section id="faq" className="pt-20 pb-28 sm:py-32">
      <div
        className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:grid-cols-2
          sm:gap-12 sm:px-6 lg:gap-16"
      >
        <h2
          className="font-display text-4xl leading-tight font-bold
            tracking-tight text-balance text-taupe-950 sm:text-5xl
            dark:text-taupe-50"
        >
          Preguntas frecuentes
        </h2>
        <div>
          <Accordion type="single" collapsible>
            {FAQ.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`faq-${index}`}
                className="border-orange-200/75 dark:border-taupe-800/40"
              >
                <AccordionTrigger
                  className="text-start text-taupe-950 sm:text-lg
                    dark:text-taupe-50 [&>svg]:text-taupe-500 sm:[&>svg]:size-5"
                >
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent
                  className="text-base leading-relaxed text-pretty
                    text-taupe-700 dark:text-taupe-300"
                >
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <div className="col-span-full">
          <p className="text-center text-taupe-700 dark:text-taupe-300">
            ¿Te quedó alguna duda? Escríbenos a{" "}
            <a
              href="mailto:contacto@biztro.co"
              className="text-taupe-600 hover:underline focus-visible:underline"
            >
              contacto@biztro.co
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
