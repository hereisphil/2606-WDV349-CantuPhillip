import type { JSX } from "react"
import { Link } from "@tanstack/react-router"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { BrandMark } from "@/components/brand-mark"
import { useFormatters } from "@/lib/formatters"

const messages = {
  title: "Page not found",
  body: "Nothing here. Your words are waiting.",
  home: "Go to home",
  proverbLabel: "An Esperanto proverb",
  translation: "Forge the iron while it is hot.",
  source: "From the <source>Proverbaro Esperanta</source>, by L. L. Zamenhof.",
} as const

/** Esperanto, so it is never translated: Klopo's motto (docs/rebranding/decision.md). */
const proverb = "Forĝu feron dum ĝi estas varmega."
const proverbSource = "https://en.wikipedia.org/wiki/Proverbaro_Esperanta"

/** Any address the app doesn't know. The proverb is the easter egg. */
export function NotFound(): JSX.Element {
  const { rich } = useFormatters()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <Link to="/" className="flex min-h-11 items-center">
        <BrandMark />
      </Link>

      <h1 className="mt-10 font-heading text-3xl font-bold tracking-tight text-foreground-strong">
        {messages.title}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{messages.body}</p>

      <Link
        to="/"
        className={cn(
          buttonVariants({ variant: "cta", size: "touch-lg" }),
          "mt-8 px-7"
        )}
      >
        {messages.home}
      </Link>

      <figure
        aria-label={messages.proverbLabel}
        className="mt-16 max-w-md border-t border-border pt-8"
      >
        <blockquote
          lang="eo"
          translate="no"
          className="font-heading text-xl font-semibold text-foreground-strong"
        >
          <p>{proverb}</p>
        </blockquote>
        <figcaption className="mt-3 text-base text-muted-foreground">
          <p>{messages.translation}</p>
          <p className="mt-1">
            {rich(messages.source, {
              source: (chunk) => (
                <a
                  href={proverbSource}
                  className="font-semibold text-link underline underline-offset-4"
                >
                  {chunk}
                </a>
              ),
            })}
          </p>
        </figcaption>
      </figure>
    </main>
  )
}
