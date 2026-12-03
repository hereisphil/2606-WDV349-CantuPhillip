import type { JSX } from "react"
import { Eye } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

const messages = {
  reveal: "Reveal answer",
} as const

/**
 * Shows the answer without typing, one Tab past the focused answer field. No Space shortcut on a
 * typing card (#239): giving up stays a deliberate step. Flip cards (#246, #248) can bring Space back.
 */
export function RevealButton({
  onReveal,
}: {
  onReveal: () => void
}): JSX.Element {
  return (
    <Button
      // Secondary to Submit (one primary action per screen), but still a large, lifted target.
      variant="outline"
      size="touch-lg"
      className="gap-2.5 rounded-xl bg-card text-base font-semibold shadow-sm hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:text-primary hover:shadow-md active:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      onClick={onReveal}
    >
      <Eye aria-hidden="true" className="size-5" />
      {messages.reveal}
    </Button>
  )
}
