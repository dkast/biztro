import Image from "next/image"

import MexicoMap from "@/components/marketing/mexico-map"

type Link = {
  text: string
  url: string
}

export const links: Link[] = [
  { text: "Términos", url: "/terms" },
  { text: "Privacidad", url: "/privacy" }
]

// skipcq: JS-0116
export default async function Footer() {
  "use cache"
  return (
    <footer
      className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-10 lg:pb-10"
    >
      <div
        className="flex flex-col flex-wrap items-center justify-center gap-x-5
          gap-y-4 md:flex-row md:justify-between"
      >
        <div className="flex items-center gap-x-2">
          <Image
            src="/safari-pinned-tab.svg"
            alt="Logo"
            width={24}
            height={24}
            unoptimized
            className="opacity-30 dark:invert"
          />
          <p className="text-sm font-medium text-taupe-500 dark:text-taupe-400">
            <span className="hidden sm:inline">biztro</span> &copy;{" "}
            {new Date().getFullYear()}
          </p>
        </div>

        <ul
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2
            sm:gap-x-10"
        >
          <li
            className="text-[15px]/normal font-medium text-taupe-500
              transition-all duration-100 ease-linear hover:text-taupe-950
              hover:underline hover:underline-offset-4 dark:text-taupe-400
              dark:hover:text-taupe-50"
          >
            <a href="mailto:contacto@biztro.co">Contacto</a>
          </li>
          {links.map((link, index) => (
            <li
              key={index}
              className="text-[15px]/normal font-medium text-taupe-500
                transition-all duration-100 ease-linear hover:text-taupe-950
                hover:underline hover:underline-offset-4 dark:text-taupe-400
                dark:hover:text-taupe-50"
            >
              <a href={link.url}>{link.text}</a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-taupe-500 dark:text-taupe-400">
            Hecho en México
          </p>
          <MexicoMap />
        </div>
      </div>
    </footer>
  )
}
