import type { JSX } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

const messages = {
  known: "I already know it",
} as const

/**
 * Settles a new word the learner already knows, with no test (#158). Quieter
 * than Reveal: most new words are new. Mount it only for `canMarkKnown` cards.
 */
export function KnownButton({ onKnow }: { onKnow: () => void }): JSX.Element {
  return (
    <Button
      variant="ghost"
      size="touch"
      className="shrink-0 gap-2 self-center px-3 text-base font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground sm:px-4"
      onClick={onKnow}
    >
      <Check aria-hidden="true" className="size-5" />
      {messages.known}
    </Button>
  )
}
