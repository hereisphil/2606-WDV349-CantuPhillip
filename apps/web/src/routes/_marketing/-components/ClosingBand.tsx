import { useId, useRef, type JSX } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useReportClosingCta } from "@/components/hero-in-view"
import { useOptionalViewer } from "@/components/session-provider"
import { track } from "@/lib/analytics"

const messages = {
  title: "Your first word",
  titleEnd: "is waiting.",
  lede: "Pick a course and meet your first words in a few minutes.",
  browse: "Pick your first course",
  browseHint: "See every course first. No account needed.",
  dashboardTitle: "Your next word",
  dashboard: "Go to your dashboard",
  dashboardLede: "Pick up where you left off.",
} as const

/** The page's last word (#292). It takes over from the footer's own call to action, which "/" leaves out. */
export function ClosingBand(): JSX.Element {
  const hintId = useId()
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const viewer = useOptionalViewer()
  const loading = viewer === undefined
  const signedIn = Boolean(viewer)
  // The header hides its amber button while this one shows, as for the hero's.
  useReportClosingCta(ctaRef)
  return (
    <section
      aria-labelledby="closing-title"
      className="px-3 pb-16 sm:px-4 lg:px-6 lg:pb-24"
    >
      <div className="mx-auto flex max-w-6xl scroll-reveal flex-col items-center rounded-2xl border border-hero-border bg-hero px-6 py-16 text-center text-hero-foreground shadow-(--hero-shadow) [--ring:var(--hero-ring)] lg:py-24">
        <h2
          id="closing-title"
          className="text-4xl leading-tight font-semibold tracking-tight text-balance lg:text-6xl"
        >
          {signedIn ? messages.dashboardTitle : messages.title}{" "}
          <span className="text-cta">{messages.titleEnd}</span>
        </h2>
        <p className="mt-5 max-w-xl text-xl text-pretty text-hero-muted-foreground">
          {signedIn ? messages.dashboardLede : messages.lede}
        </p>
        <Link
          ref={ctaRef}
          to={signedIn ? "/dashboard" : "/courses"}
          aria-describedby={signedIn || loading ? undefined : hintId}
          onClick={() => {
            if (signedIn) return
            track({ name: "cta_clicked", properties: { location: "closing" } })
          }}
          className={cn(
            buttonVariants({ variant: "cta", size: "touch-xl" }),
            "mt-10 w-full px-8 sm:w-auto sm:min-w-72",
            loading && "invisible"
          )}
        >
          {signedIn ? messages.dashboard : messages.browse}
          <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
        </Link>
        <p
          id={hintId}
          className={cn(
            "mt-3 text-base text-balance text-hero-muted-foreground",
            (signedIn || loading) && "invisible"
          )}
        >
          {messages.browseHint}
        </p>
      </div>
    </section>
  )
}
