import Footer from "@/components/marketing/footer"
import Navbar from "@/components/marketing/nav-bar"
import SafariEdges from "@/components/marketing/safari-edges"
import { allo } from "@/app/fonts/allo"

export default function BlogLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className={`${allo.variable} morning blog flex flex-1 flex-col
        bg-orange-50 dark:bg-taupe-950`}
    >
      <SafariEdges blog />
      <Navbar blog />
      <main className="flex-1 pt-16">{children}</main>
      <Footer />
    </div>
  )
}
