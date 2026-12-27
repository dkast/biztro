import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"

import BlogBand from "@/components/marketing/blog-band"
import Mdx from "@/components/marketing/mdx"
import Waitlist from "@/components/marketing/waitlist"
import { blogPosts } from "@/lib/blog"

export const instant = false

type Props = { params: Promise<{ slug: string[] }> }

// skipcq: JS-0116
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return blogPosts.map(post => ({
    slug: post.slug.split("/")
  }))
}

// skipcq: JS-0116
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug.join("/")
  const post = blogPosts.find(post => post.slug === slug)

  if (!post) return {}

  return { title: post.title, description: post.description }
}

export default async function Page({ params }: Props) {
  const slug = (await params).slug.join("/")
  const index = blogPosts.findIndex(post => post.slug === slug)
  const post = blogPosts[index]

  if (!post) {
    return notFound()
  }

  // The next older post, wrapping around to the newest.
  const nextPost =
    blogPosts.length > 1 ? blogPosts[(index + 1) % blogPosts.length] : null

  return (
    <>
      <article>
        <BlogBand post={post} />
        <div
          className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-4 py-12 sm:px-6
            lg:grid-cols-[minmax(0,1fr)_19rem] lg:px-8 lg:py-20"
        >
          <aside
            className="flex flex-col items-start gap-6 self-start lg:sticky
              lg:top-24 lg:col-start-2 lg:row-start-1"
          >
            <div className="flex items-center gap-3">
              <Image
                src={`/${post.avatar}`}
                alt=""
                width={48}
                height={48}
                className="rounded-full"
              />
              <p className="leading-tight">
                <span className="block font-semibold">{post.author}</span>
                <span className="text-sm text-stone-600 dark:text-taupe-400">
                  {post.position}
                </span>
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex min-h-11 items-center gap-2 font-semibold
                text-orange-700 underline-offset-4 hover:underline
                dark:text-orange-300"
            >
              <ArrowLeft aria-hidden className="size-4" />
              Todos los artículos
            </Link>
          </aside>
          <div className="max-w-xl min-w-0 lg:col-start-1 lg:row-start-1">
            <Mdx code={post.body} className="typeset-blog" />
          </div>
        </div>
      </article>
      <section
        aria-labelledby="blog-signup"
        className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-4 pb-16
          sm:px-6 lg:px-8 lg:pb-24"
      >
        <h2
          id="blog-signup"
          className="max-w-2xl text-3xl font-semibold tracking-tight
            text-balance sm:text-4xl"
        >
          ¿Quieres participar en nuestro programa beta?
        </h2>
        <p className="text-lg text-stone-700 dark:text-taupe-300">
          Únete a nuestra lista de espera para recibir una invitación
        </p>
        <div className="mt-2 w-full max-w-md">
          <Waitlist light />
        </div>
      </section>
      {nextPost && <BlogBand post={nextPost} cta="Sigue leyendo" compact />}
    </>
  )
}
