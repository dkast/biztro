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
          className="bento-stage grid items-end overflow-hidden rounded-xl
            bg-taupe-950"
        >
          <PublishStage />
        </div>
        <figcaption className="mt-6">
          <h3
            className="font-display text-2xl leading-snug font-semibold
              tracking-tight text-balance"
          >
            Publica cuando estés listo
          </h3>
          <p
            className="mt-2 max-w-prose leading-relaxed text-pretty
              text-taupe-700 dark:text-taupe-300"
          >
            Sube un precio o agota un platillo entre turnos y publica el cambio
            en cuanto termines.
          </p>
        </figcaption>
      </figure>
      <figure>
        <div
          inert
          className="bento-stage grid items-end overflow-hidden rounded-xl
            bg-orange-100"
        >
          <QrStage />
        </div>
        <figcaption className="mt-6">
          <h3
            className="font-display text-2xl leading-snug font-semibold
              tracking-tight text-balance"
          >
            Un solo QR para todo tu negocio
          </h3>
          <p
            className="mt-2 max-w-prose leading-relaxed text-pretty
              text-taupe-700 dark:text-taupe-300"
          >
            Tus clientes escanean el código con su cámara y ven el menú
            actualizado al momento en su navegador.
          </p>
        </figcaption>
      </figure>
    </div>
  )
}
