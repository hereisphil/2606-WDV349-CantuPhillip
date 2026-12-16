import { createFileRoute, Outlet } from "@tanstack/react-router"

// Each page draws its own frame (`AuthFrame`): the hero side, the form and the footer.
export const Route = createFileRoute("/_auth")({
  component: Outlet,
})
