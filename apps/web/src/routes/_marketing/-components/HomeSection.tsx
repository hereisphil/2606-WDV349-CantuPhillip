import type { JSX, ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"

/** The homepage's section frame (#292): as wide as the header, eased in once as it scrolls into view. */
export function HomeSection({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string
  labelledBy: string
  className?: string
  children: ReactNode
}): JSX.Element {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "scroll-mt-(--marketing-header-clearance) py-20 lg:py-28",
        className
      )}
    >
      <div className="mx-auto max-w-6xl scroll-reveal px-6">{children}</div>
    </section>
  )
}

/** A short label, the heading and an optional lede, start-aligned. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lede,
  tone = "page",
}: {
  id: string
  eyebrow: string
  title: ReactNode
  lede?: string
  tone?: "page" | "hero"
}): JSX.Element {
  const onHero = tone === "hero"
  return (
    <div>
      <p
        className={cn(
          "text-sm font-semibold",
          onHero ? "text-cta" : "text-emphasis"
        )}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "mt-2 text-4xl leading-tight font-semibold tracking-tight text-balance lg:text-5xl",
          onHero ? "text-hero-foreground" : "text-foreground-strong"
        )}
      >
        {title}
      </h2>
      {lede === undefined ? null : (
        <p
          className={cn(
            "mt-4 max-w-2xl text-lg leading-relaxed text-pretty",
            onHero ? "text-hero-muted-foreground" : "text-muted-foreground"
          )}
        >
          {lede}
        </p>
      )}
    </div>
  )
}
