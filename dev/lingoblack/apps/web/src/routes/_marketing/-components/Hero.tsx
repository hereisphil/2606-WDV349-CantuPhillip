import { useId, useRef, type JSX } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowRight } from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { BrandMark } from "@/components/brand-mark"
import { useReportHeroCta, useReportHeroLogo } from "@/components/hero-in-view"
import { marketingSections } from "@/components/marketing-sections"
import { useOptionalViewer } from "@/components/session-provider"
import { track } from "@/lib/analytics"

const messages = {
  browse: "Pick your first course",
  browseHint: "See every course first. No account needed.",
  dashboard: "Go to your dashboard",
  howItWorks: "See how it works",
} as const

export function Hero(): JSX.Element {
  const hintId = useId()
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const logoRef = useRef<HTMLSpanElement>(null)
  // A returning learner gets a way back to their courses (#238).
  const viewer = useOptionalViewer()
  const loading = viewer === undefined
  const signedIn = Boolean(viewer)
  // The header hides its own amber button while this one is on screen.
  useReportHeroCta(ctaRef)
  // And the phone header hides its brand mark while this one shows (#251).
  useReportHeroLogo(logoRef)
  return (
    <section className="mx-auto flex min-h-[calc(100svh-var(--marketing-header-clearance))] max-w-4xl flex-col items-center justify-center px-6 pt-16 pb-24 text-center">
      <span ref={logoRef} className="inline-flex">
        <BrandMark size="hero" />
      </span>

      <h1 className="mt-10 text-5xl font-semibold text-balance sm:mt-12 sm:text-6xl lg:text-7xl">
        Stop Brute-Forcing Your{" "}
        <span className="text-primary">Vocabulary.</span>
      </h1>

      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:mt-8 sm:text-xl">
        Spaced repetition meets crowdsourced visual memory hooks, so a new word
        sticks the first time you meet it.
      </p>

      {/* One main action (#198): the catalog, where every sign-up starts.
          A signed-in learner's is their dashboard instead (#238). */}
      <div className="mt-10 flex w-full max-w-xs flex-col items-center gap-3 sm:mt-12 sm:max-w-none">
        {/* One node for both versions, so the header keeps watching it. While
            the session loads it holds its place unseen, so nothing jumps. */}
        <Link
          ref={ctaRef}
          to={signedIn ? "/dashboard" : "/courses"}
          aria-describedby={signedIn || loading ? undefined : hintId}
          onClick={() => {
            // A sign-up step; the way back to the dashboard isn't one.
            if (signedIn) return
            track({ name: "cta_clicked", properties: { location: "hero" } })
          }}
          className={cn(
            buttonVariants({ variant: "cta", size: "touch-xl" }),
            "w-full px-8 sm:w-auto sm:min-w-72",
            loading && "invisible"
          )}
        >
          {signedIn ? messages.dashboard : messages.browse}
          <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
        </Link>
        {/* Only a visitor reads the hint. The line keeps its height for
            everyone else, so the links below never jump. */}
        <p
          id={hintId}
          className={cn(
            "text-base text-balance text-muted-foreground",
            (signedIn || loading) && "invisible"
          )}
        >
          {messages.browseHint}
        </p>
        <Link
          to="/"
          hash={marketingSections.whyMnemonics}
          className={cn(
            buttonVariants({ variant: "link", size: "touch" }),
            "font-semibold underline"
          )}
        >
          {messages.howItWorks}
        </Link>
      </div>
    </section>
  )
}
