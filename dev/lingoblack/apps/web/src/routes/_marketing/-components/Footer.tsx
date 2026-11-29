import type { JSX } from "react"
import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { SiteFooterNav } from "@/components/site-footer-nav"
import { BRAND } from "@workspace/schemas/brand"

export function Footer(): JSX.Element {
  return (
    <footer className="bg-brand-charcoal text-brand-surface">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <div className="flex flex-col items-center text-center">
          <h2 className="text-3xl font-semibold text-balance sm:text-4xl">
            Ready to stop forgetting?
          </h2>
          <p className="mt-4 max-w-md text-lg text-pretty text-brand-surface/75">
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
            Start Learning Free
          </Link>
        </div>

        <div className="mt-16">
          <SiteFooterNav tone="onDark" />
        </div>
      </div>
    </footer>
  )
}
