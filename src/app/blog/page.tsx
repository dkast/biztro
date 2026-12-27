import type { Metadata } from "next"

import BlogBand from "@/components/marketing/blog-band"
import { blogPosts } from "@/lib/blog"

export const metadata: Metadata = {
  title: "Blog",
  description: "Funciones nuevas y avisos de Biztro para tu negocio de comida."
}

export default function Page() {
  return (
    <>
      <h1 className="sr-only">Blog de Biztro</h1>
      {blogPosts.length === 0 && (
        <p className="px-4 py-24 text-center text-lg">
          Todavía no hay artículos.
        </p>
      )}
      {blogPosts.map((post, index) => (
        <BlogBand
          key={post.slug}
          post={post}
          cta="Leer artículo"
          compact={index > 0}
        />
      ))}
    </>
  )
}
