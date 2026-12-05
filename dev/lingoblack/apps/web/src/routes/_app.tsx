import type { JSX } from "react"
import { createFileRoute, Outlet } from "@tanstack/react-router"
import { AppShell } from "@/components/app-shell"
import { isPreviewName } from "@/lib/preview-name"
import { requireViewer } from "@/lib/session"

export const Route = createFileRoute("/_app")({
  beforeLoad: requireViewer(
    import.meta.env.PREVIEWS
      ? async (preview) =>
          isPreviewName(
            (await import("./_app/-components/dashboard-previews"))
              .previewNames,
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
