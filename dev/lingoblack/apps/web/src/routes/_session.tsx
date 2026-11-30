import type { JSX } from "react"
import { createFileRoute, Outlet } from "@tanstack/react-router"
import { requireViewer } from "@/lib/session"

// Distraction-free shell for study sessions: no app sidebar, no marketing chrome.
// Pathless, so `/study/$courseId` keeps its URL. Providers live in `main.tsx`.
export const Route = createFileRoute("/_session")({
  // Preview list loads in development and CI audit builds; production has none.
  beforeLoad: requireViewer(
    import.meta.env.DEV || import.meta.env.VITE_A11Y_AUDIT === "1"
      ? async (preview) =>
          (
            await import("./_session/-components/study-previews")
          ).isStudyPreviewName(preview)
      : undefined
  ),
  component: SessionLayout,
})

function SessionLayout(): JSX.Element {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-background">
      <Outlet />
    </div>
  )
}
