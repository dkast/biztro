import { MDXContent } from "@content-collections/mdx/react"

import { cn } from "@/lib/utils"

interface MdxProps {
  code: string
  className?: string
}

const Mdx = ({ code, className }: MdxProps) => {
  return (
    <div className={cn("typeset typeset-reading", className)}>
      <MDXContent code={code} />
    </div>
  )
}

export default Mdx
