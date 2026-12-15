import Image from "next/image"

import Waitlist from "@/components/marketing/waitlist"
import courtyard from "../../../public/landing-bg.png"

export default function CTABanner() {
  return (
    <section
      id="cta-banner"
      className="relative isolate flex flex-col items-center gap-6 bg-stone-950
        px-4 py-24 text-center text-orange-50"
    >
      <Image
        src={courtyard}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover opacity-35"
      />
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
