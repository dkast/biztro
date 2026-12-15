import { PublishStage, QrStage } from "@/components/marketing/bento-stages"

export default function FeaturesBento() {
  return (
    <div
      className="biztro-bento mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8
        sm:py-24 md:grid-cols-2 md:gap-6"
    >
      <figure>
        <div
          inert
          className="bento-stage grid items-center overflow-hidden rounded-xl
            bg-taupe-950"
        >
          <PublishStage />
        </div>
        <figcaption className="mt-6">
          <h3 className="font-display text-2xl font-semibold">
            Publica cuando estés listo
          </h3>
          <p className="mt-2 text-taupe-700 dark:text-taupe-300">
            Cambia el precio de un café y publica la nueva carta desde el
            navegador.
          </p>
        </figcaption>
      </figure>
      <figure>
        <div
          inert
          className="bento-stage grid items-center overflow-hidden rounded-xl
            bg-orange-100"
        >
          <QrStage />
        </div>
        <figcaption className="mt-6">
          <h3 className="font-display text-2xl font-semibold">
            Conserva el QR de cada mesa
          </h3>
          <p className="mt-2 text-taupe-700 dark:text-taupe-300">
            Al escanearlo, tus clientes ven el precio actualizado sin instalar
            una app ni descargar otro PDF.
          </p>
        </figcaption>
      </figure>
    </div>
  )
}
