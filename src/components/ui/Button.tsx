import * as React from "react"

import { cn } from "@/lib/utils"

export type ButtonProps = React.ComponentProps<"button">

// Solid ink button; turns oxblood on hover.
function Button({ className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "kicker inline-flex items-center justify-center gap-2 bg-ink px-6 py-3.5 text-paper transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-60",
        className
      )}
      {...props}
    />
  )
}

export { Button }
