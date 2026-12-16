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
  // The auth pages' hero side: a band on a phone, a panel from 64 rem (#293).
  panel: {
    row: "gap-2 text-lg lg:gap-2.5 lg:text-2xl",
    diamond: "size-7 lg:size-9",
  },
} as const

/** The black diamond: an expert ski run's sign, cut like a stone (docs/rebranding/decision.md). */
function BlackDiamond({ className }: { className?: string }): JSX.Element {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("shrink-0 mark-halo", className)}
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
      {/* A gold ridge on the two upper edges, widest at the peak: it reads as a summit. */}
      <path className="fill-mark-gleam" d="M4 16 16 1 28 16 16 3.6Z" />
    </svg>
  )
}

export function BrandMark({
  size = "default",
  surface = "page",
  wordClassName,
}: {
  size?: keyof typeof markSizes
  /** `hero`: on the black hero, where the stone is lit as in the dark theme. */
  surface?: "page" | "hero"
  wordClassName?: string
}): JSX.Element {
  const mark = markSizes[size]
  const onHero = surface === "hero"

  return (
    <span
      className={cn(
        "inline-flex items-center",
        mark.row,
        onHero && "mark-on-hero"
      )}
    >
      <BlackDiamond className={mark.diamond} />
      {/* A product name: never translated (translate="no" also tells browser translators). */}
      <span
        translate="no"
        className={cn(
          "font-medium tracking-tight",
          onHero ? "text-hero-foreground" : "text-foreground-strong",
          wordClassName
        )}
      >
        Lingo
        <span className="font-black">Black</span>
      </span>
    </span>
  )
}
