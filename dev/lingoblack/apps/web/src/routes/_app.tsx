import type { JSX } from "react"
import { createFileRoute, Outlet } from "@tanstack/react-router"
import { AppShell } from "@/components/app-shell"
import { requireViewer } from "@/lib/session"

export const Route = createFileRoute("/_app")({
  // Preview list loads in development and CI audit builds; production has none.
  beforeLoad: requireViewer(
    import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1"
      ? async (preview) =>
          (await import("./_app/-components/dashboard-previews")).isPreviewName(
            preview
          )
      : undefined
  ),
  component: AppLayout,
})

function AppLayout(): JSX.Element {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
