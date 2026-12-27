import { cn } from "@/lib/utils"

export default function TitleSection({
  title,
  tagline,
  align = "center",
  inverted = false,
  className
}: {
  title: string
  tagline?: string
  align?: "center" | "left"
  inverted?: boolean
  className?: string
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <h2
        className={cn(
          `font-display text-4xl leading-tight font-bold tracking-tight
          text-balance sm:text-5xl`,
          inverted ? "text-orange-50" : "text-taupe-950 dark:text-orange-50"
        )}
      >
        {title}
      </h2>
      {tagline && (
        <p
          className={cn(
            "mt-5 max-w-2xl text-lg leading-relaxed text-pretty",
            align === "center" && "mx-auto",
            inverted
              ? "text-orange-100/90"
              : "text-taupe-700 dark:text-taupe-300"
          )}
        >
          {tagline}
        </p>
      )}
    </div>
  )
}
