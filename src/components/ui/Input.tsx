import * as React from "react"

import { cn } from "@/lib/utils"

// Underline field in the editorial style. Also used for <textarea> via fieldClass.
export const fieldClass =
  "w-full border-0 border-b border-ink/40 bg-transparent px-0 py-2 text-lg transition-colors placeholder:text-muted/70 hover:border-ink focus:border-accent focus:outline-none disabled:opacity-50"

export type InputProps = React.ComponentProps<"input">

function Input({ className, ...props }: InputProps) {
  return <input className={cn(fieldClass, className)} {...props} />
}

export { Input }
