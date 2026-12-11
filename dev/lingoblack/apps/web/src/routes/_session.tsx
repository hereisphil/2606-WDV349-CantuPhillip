import { useEffect, type JSX } from "react"
import { createFileRoute, Outlet } from "@tanstack/react-router"
import { isPreviewName } from "@/lib/preview-name"
import { requireViewer } from "@/lib/session"
import { leaveFocusMode } from "./_session/-components/use-focus-mode"

// Distraction-free shell for study sessions: no app sidebar, no marketing chrome.
// Pathless, so `/study/$courseId` keeps its URL. Providers live in `main.tsx`.
export const Route = createFileRoute("/_session")({
  beforeLoad: requireViewer(
    import.meta.env.PREVIEWS
      ? async (preview) =>
          isPreviewName(
            (await import("./_session/-components/study-previews"))
              .studyPreviewNames,
            preview
          )
      : undefined
  ),
  component: SessionLayout,
})

function SessionLayout(): JSX.Element {
  // Focus mode (#290) lasts through the summary and "Learn 5 more", and ends with the session.
  useEffect(() => leaveFocusMode, [])

  return (
    <div className="flex min-h-dvh w-full flex-col bg-background">
      <Outlet />
    </div>
  )
}
