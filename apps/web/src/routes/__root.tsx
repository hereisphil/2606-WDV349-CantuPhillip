import { lazy, Suspense, type ComponentType } from "react"
import type { QueryClient } from "@tanstack/react-query"
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
} from "@tanstack/react-router"
import { NotFound } from "@/components/not-found"

const TanStackRouterDevtools: ComponentType<{
  position?: "bottom-left" | "bottom-right" | "top-left" | "top-right"
}> = import.meta.env.DEV_TOOLS
  ? lazy(() =>
      import("@tanstack/react-router-devtools").then((mod) => ({
        default: mod.TanStackRouterDevtools,
      }))
    )
  : () => null

// A quick jump to the `?preview=` snapshots while developing.
const DevPreviewsMenu: ComponentType = import.meta.env.DEV_TOOLS
  ? lazy(() => import("@/components/dev-previews-menu"))
  : () => null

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
