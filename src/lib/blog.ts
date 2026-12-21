import { allPosts } from "content-collections"

// Frontmatter dates have no time, so format in UTC to keep the written day.
const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "long",
  timeZone: "UTC"
})

// Newest first. The newest post is "sun"; older tones count from the oldest
// post, so publishing doesn't recolour the archive.
export const blogPosts = allPosts
  .toSorted((a, b) => b.date.localeCompare(a.date))
  .map((post, index) => ({
    ...post,
    slug: post._meta.path,
    formattedDate: dateFormatter.format(new Date(post.date)),
    tone:
      index === 0 ? "sun" : (allPosts.length - index) % 2 ? "night" : "peach"
  }))

export type BlogPost = (typeof blogPosts)[number]
