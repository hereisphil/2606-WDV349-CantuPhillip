import type { JSX } from "react"
import { cn } from "@workspace/ui/lib/utils"

const markSizes = {
  default: {
    row: "gap-2",
    diamond: "size-7",
  },
  hero: {
    row: "gap-2.5 text-2xl sm:text-3xl",
    diamond: "size-9 sm:size-11",
  },
} as const

/** The black diamond: an expert ski run's sign, cut like a stone (docs/rebranding/decision.md). */
function BlackDiamond({ className }: { className?: string }): JSX.Element {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      <path className="fill-mark" d="M16 1 28 16 16 31 4 16Z" />
      {/* Three facets, lit from the upper left. The fourth stays the body's black. */}
      <path className="fill-mark-facet" d="M16 1 4 16 16 12.5Z" />
      <path
        className="fill-mark-facet"
        fillOpacity="0.55"
        d="M16 1 16 12.5 28 16Z"
      />
      <path
        className="fill-mark-facet"
        fillOpacity="0.28"
        d="M4 16 16 31 16 12.5Z"
      />
      <path
        className="fill-none stroke-mark-outline"
        strokeWidth="1"
        strokeLinejoin="round"
        d="M16 1 28 16 16 31 4 16Z"
      />
      {/* A gold ridge on the two upper edges, widest at the peak: it reads as a summit. */}
      <path className="fill-mark-gleam" d="M4 16 16 1 28 16 16 3.6Z" />
    </svg>
  )
}

export function BrandMark({
  size = "default",
  wordClassName,
}: {
  size?: keyof typeof markSizes
  wordClassName?: string
}): JSX.Element {
  const mark = markSizes[size]

  return (
    <span className={cn("inline-flex items-center", mark.row)}>
      <BlackDiamond className={mark.diamond} />
      {/* A product name: never translated (translate="no" also tells browser translators). */}
      <span
        translate="no"
        className={cn(
          "font-medium tracking-tight text-foreground-strong",
          wordClassName
        )}
      >
        Lingo
        {/* "Black" is set in the typeface's Black weight. */}
        <span className="font-black">Black</span>
      </span>
    </span>
  )
}
