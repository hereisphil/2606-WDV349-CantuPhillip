import type { JSX } from "react"
import { Spinner } from "@workspace/ui/components/spinner"
import { Text } from "@workspace/ui/components/text"

/** A route's pending state: a spinner and what is on its way. */
export function LoadingRow({ label }: { label: string }): JSX.Element {
  return (
    <div
      role="status"
      className="flex items-center gap-3 text-muted-foreground"
    >
      <Spinner />
      <Text variant="muted">{label}</Text>
    </div>
  )
}
