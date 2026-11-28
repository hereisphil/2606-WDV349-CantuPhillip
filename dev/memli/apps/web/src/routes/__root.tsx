import { lazy, Suspense, type ComponentType } from "react"
import type { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from "@tanstack/react-router"
import { NotFound } from "@/components/not-found"

// Hidden in production and during the axe audit (VITE_A11Y_AUDIT), so CI only
// judges product UI — not the floating TanStack Router Devtools button.
const TanStackRouterDevtools: ComponentType<{
  position?: "bottom-left" | "bottom-right" | "top-left" | "top-right"
}> =
  import.meta.env.PROD || import.meta.env.VITE_A11Y_AUDIT === "1"
    ? () => null
    : lazy(() =>
        import("@tanstack/react-router-devtools").then((mod) => ({
          default: mod.TanStackRouterDevtools,
        }))
      )

// Same gating as the devtools: a quick jump to the `?preview=` snapshots while developing.
const DevPreviewsMenu: ComponentType =
  import.meta.env.PROD || import.meta.env.VITE_A11Y_AUDIT === "1"
    ? () => null
    : lazy(() => import("@/components/dev-previews-menu"))

/** What every route's loader gets, set in main.tsx. */
type RouterContext = {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <>
      <HeadContent />
      <Outlet />
      <Suspense>
        <TanStackRouterDevtools position="bottom-right" />
        <DevPreviewsMenu />
      </Suspense>
    </>
  ),
  notFoundComponent: NotFound,
})
