import type { JSX } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { footerNav, MarketingLink } from "@/components/site-nav"
import { BRAND } from "@workspace/schemas/brand"

type Tone = "onLight" | "onDark"

const tones: Record<Tone, { nav: string; link: string; copyright: string }> = {
  // The auth pages (#293), which meet the app's floors: 44 px links, 16 px gray text.
  onLight: {
    nav: "gap-x-6",
    link: "min-h-11 text-base text-muted-foreground hover:text-foreground",
    copyright: "mt-6 text-base text-muted-foreground",
  },
  // The marketing footer, which has not had its design pass.
  onDark: {
    nav: "gap-x-7 gap-y-3",
    link: "touch-target text-sm text-brand-surface/75 hover:text-white",
    copyright: "mt-8 text-sm text-brand-surface/60",
  },
}

export function SiteFooterNav({ tone }: { tone: Tone }): JSX.Element {
  const { nav, link, copyright } = tones[tone]
  const linkClass = cn(
    "inline-flex items-center font-ui font-medium transition-colors",
    link
  )

  return (
    <>
      <nav className={cn("flex flex-wrap items-center justify-center", nav)}>
        {footerNav.map((id) => (
          <MarketingLink key={id} id={id} className={linkClass} />
        ))}
      </nav>

      <p className={cn("text-center", copyright)}>
        &copy; {new Date().getFullYear()} {BRAND.name}. Learn faster, remember
        forever.
      </p>
    </>
  )
}
