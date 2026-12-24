import { allPosts } from "content-collections"

// Frontmatter dates have no time, so format in UTC to keep the written day.
const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeZone: "UTC"
})

// Newest first.
export const blogPosts = allPosts
  .toSorted((a, b) => b.date.localeCompare(a.date))
  .map(post => ({
    ...post,
    slug: post._meta.path,
    formattedDate: dateFormatter.format(new Date(post.date))
  }))

export type BlogPost = (typeof blogPosts)[number]
