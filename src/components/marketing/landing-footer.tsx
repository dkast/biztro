import MexicoMap from "@/components/marketing/mexico-map"
import Waitlist from "@/components/marketing/waitlist"

const columns = [
  {
    title: "Producto",
    links: [
      { text: "Cómo funciona", url: "#how-it-works" },
      { text: "Ventas y cocina", url: "#benefits" },
      { text: "Precios", url: "#pricing" },
      { text: "Preguntas", url: "#faq" }
    ]
  },
  {
    title: "Biztro",
    links: [
      { text: "Blog", url: "/blog" },
      { text: "Términos", url: "/terms" },
      { text: "Privacidad", url: "/privacy" },
      { text: "Contacto", url: "mailto:contacto@biztro.co" }
    ]
  }
]

// skipcq: JS-0116
export default async function LandingFooter() {
  "use cache"
  return (
    <footer className="landing-footer relative overflow-hidden text-orange-50">
      <div
        className="relative z-10 mx-auto grid max-w-6xl gap-16 px-5 pt-12
          sm:px-8 lg:grid-cols-5"
      >
        <section
          id="cta-banner"
          className="flex scroll-mt-24 flex-col items-start gap-5 lg:col-span-3"
        >
          <h2
            className="font-display text-4xl leading-tight font-bold
              tracking-tight text-balance sm:text-5xl"
          >
            Pon el menú de tu negocio en línea
          </h2>
          <p className="max-w-md leading-relaxed text-pretty text-orange-100/80">
            Déjanos tu correo y te avisaremos en cuanto puedas crear tu menú QR
            en Biztro.
          </p>
          <Waitlist />
        </section>
        <nav
          aria-label="Pie de página"
          className="grid grid-cols-2 gap-8 lg:col-span-2"
        >
          {columns.map(column => (
            <div key={column.title}>
              <h3 className="text-sm text-orange-200/60">{column.title}</h3>
              <ul className="mt-4 space-y-3">
                {column.links.map(link => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      className="text-orange-50/85 underline-offset-4
                        transition-colors hover:text-white hover:underline"
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div
        className="relative z-10 mx-auto mt-20 flex max-w-6xl items-center
          justify-between gap-4 px-5 text-sm text-orange-100/60 sm:px-8"
      >
        <p>biztro &copy; {new Date().getFullYear()}</p>
        <div className="flex items-center gap-2">
          <p>Hecho en México</p>
          <MexicoMap className="fill-current" />
        </div>
      </div>
      <div className="relative mt-10" aria-hidden>
        <div className="footer-glow" />
        <p className="footer-wordmark relative select-none">biztro</p>
      </div>
    </footer>
  )
}
