import Waitlist from "@/components/marketing/waitlist"

export default function CTABanner() {
  return (
    <section
      id="cta-banner"
      className="flex flex-col items-center gap-6 bg-orange-600 px-4 py-24
        text-center text-taupe-950"
    >
      <h2
        className="font-display text-4xl font-semibold tracking-tight
          text-balance sm:text-5xl"
      >
        Solicita acceso anticipado a Biztro
      </h2>
      <p>Te avisaremos por correo cuando puedas crear tu menú QR.</p>
      <Waitlist />
    </section>
  )
}
