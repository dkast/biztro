import { ViewTransition } from "react"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

import type { BlogPost } from "@/lib/blog"
import { cn } from "@/lib/utils"

/**
 * A post's colour band. With `cta` the whole band links to the post; without
 * it the band is the article's title page. The shared transition names let one
 * turn into the other on navigation.
 */
export default function BlogBand({
  post,
  cta,
  compact = false
}: {
  post: BlogPost
  cta?: string
  compact?: boolean
}) {
  const Heading = cta ? "h2" : "h1"
  const transitionKey = post.slug.replaceAll("/", "-")

  return (
    <ViewTransition
      name={`blog-band-${transitionKey}`}
      share={`blog-morph blog-tone-${post.tone}`}
      default="none"
    >
      <section className="blog-band" data-tone={post.tone}>
        <div
          className={cn(
            `mx-auto grid max-w-7xl gap-6 px-4 sm:px-6
            lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-16 lg:px-8`,
            compact ? "py-12 lg:py-16" : "pt-14 pb-12 lg:pt-24 lg:pb-14"
          )}
        >
          <div>
            <ViewTransition
              name={`blog-title-${transitionKey}`}
              share="blog-title"
              default="none"
            >
              <Heading
                className={cn("blog-title", compact && "blog-title-compact")}
              >
                {cta ? (
                  <Link
                    href={`/blog/${post.slug}`}
                    className="after:absolute after:inset-0"
                  >
                    {post.title}
                  </Link>
                ) : (
                  post.title
                )}
              </Heading>
            </ViewTransition>
            <p className="blog-band-soft mt-5 text-base font-semibold">
              {post.category} ·{" "}
              <time dateTime={post.date}>{post.formattedDate}</time>
            </p>
          </div>
          <div className="flex flex-col items-start gap-5">
            <p
              className="blog-band-soft max-w-md text-lg text-pretty lg:text-xl"
            >
              {post.description}
            </p>
            {cta && (
              <span aria-hidden className="blog-pill">
                {cta}
                <ArrowRight className="size-4" />
              </span>
            )}
          </div>
        </div>
      </section>
    </ViewTransition>
  )
}
