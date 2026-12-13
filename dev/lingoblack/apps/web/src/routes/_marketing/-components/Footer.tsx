import type { JSX } from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { SiteFooterNav } from "@/components/site-footer-nav"
import { BRAND } from "@workspace/schemas/brand"

export function Footer(): JSX.Element {
  // The homepage ends on its own call to action (#292), so its footer is the links alone.
  const onHome = useRouterState({
    select: (state) => state.location.pathname === "/",
  })
  return (
    <footer className="bg-hero text-hero-foreground [--ring:var(--hero-ring)]">
      <div
        className={cn(
          "mx-auto max-w-6xl px-6",
          onHome ? "py-12" : "py-20 sm:py-24"
        )}
      >
        {onHome ? null : (
          <div className="mb-16 flex flex-col items-center text-center">
            <h2 className="text-3xl font-semibold text-balance sm:text-4xl">
              Ready to stop forgetting?
            </h2>
            <p className="mt-4 max-w-md text-lg text-pretty text-hero-muted-foreground">
              Join other language learners optimizing their brains and learning
              with {BRAND.name}.
            </p>
            {/* Every sign-up starts from a course (#198), so "start" opens the
              catalog. Not amber: the header's amber button is on screen here. */}
            <Link
              to="/courses"
              className={cn(
                buttonVariants({ size: "touch-lg" }),
                "mt-10 w-full max-w-xs px-7 sm:w-auto sm:max-w-none"
              )}
            >
              Start learning free
            </Link>
          </div>
        )}

        <SiteFooterNav tone="onDark" />
      </div>
    </footer>
  )
}
