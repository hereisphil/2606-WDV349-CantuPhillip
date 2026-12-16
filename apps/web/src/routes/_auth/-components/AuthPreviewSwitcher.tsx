import type { JSX } from "react"
import {
  PreviewLinks,
  PreviewNav,
  type PreviewLinkProps,
} from "@/components/PreviewSwitcher"
import type { AuthPreview } from "./auth-previews"

/** Links between an auth page's `?preview=` states, over what the open one shows. Development only. */
export function AuthPreviewSwitcher<Name extends string>({
  previews,
  names,
  current,
  renderLink,
}: {
  previews: Readonly<Record<Name, AuthPreview>>
  names: readonly Name[]
  current: Name
  renderLink: (name: Name, props: PreviewLinkProps) => JSX.Element
}): JSX.Element {
  return (
    <PreviewNav
      label="Sign-in previews"
      className="mb-4 flex w-full max-w-md flex-col gap-1.5"
    >
      <div className="flex flex-wrap items-center gap-1">
        <PreviewLinks
          names={names}
          current={current}
          describe={(name) => previews[name].description}
          renderLink={renderLink}
        />
      </div>
      <p className="text-muted-foreground">{previews[current].description}</p>
    </PreviewNav>
  )
}
