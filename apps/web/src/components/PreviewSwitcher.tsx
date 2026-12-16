import { Fragment, type JSX, type ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"

// Development only (#113). The file name keeps it under `dev-only-guard.ts`.

/** What a switcher link needs, besides where it goes. */
export type PreviewLinkProps = {
  title: string | undefined
  "aria-current": "page" | undefined
  className: string
  children: ReactNode
}

type LinksProps<Name extends string> = {
  names: readonly Name[]
  current: Name
  /** One line on what a preview shows, for its link's tooltip. */
  describe?: (name: Name) => string
  /** The page draws each link, so its route types check the preview name. */
  renderLink: (name: Name, props: PreviewLinkProps) => JSX.Element
}

/** One link for each preview, the one on screen marked. For a switcher with its own layout. */
export function PreviewLinks<Name extends string>({
  names,
  current,
  describe,
  renderLink,
}: LinksProps<Name>): JSX.Element {
  return (
    <>
      {names.map((name) => (
        <Fragment key={name}>
          {renderLink(name, {
            title: describe?.(name),
            "aria-current": name === current ? "page" : undefined,
            className:
              "touch-target inline-flex min-h-6 items-center rounded-md px-2 py-1 hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground",
            children: name,
          })}
        </Fragment>
      ))}
    </>
  )
}

/** The dashed frame around a page's preview links. */
export function PreviewNav({
  label,
  className,
  children,
}: {
  label: string
  className: string
  children: ReactNode
}): JSX.Element {
  return (
    <nav
      aria-label={label}
      // Design-floor checks (e2e/floors.spec.ts) skip DEV-only tools.
      data-dev-only=""
      className={cn(
        "rounded-lg border border-dashed border-muted-foreground/40 p-2 text-xs",
        className
      )}
    >
      {children}
    </nav>
  )
}

/** Links between a page's `?preview=` states, on one line. */
export function PreviewSwitcher<Name extends string>({
  label,
  ...links
}: LinksProps<Name> & { label: string }): JSX.Element {
  return (
    <PreviewNav label={label} className="flex flex-wrap items-center gap-2">
      <span className="font-medium text-muted-foreground">Preview</span>
      <PreviewLinks {...links} />
    </PreviewNav>
  )
}
