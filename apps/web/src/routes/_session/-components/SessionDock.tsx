import type { ComponentProps, JSX } from "react"
import { cn } from "@workspace/ui/lib/utils"

type SessionDockProps = ComponentProps<"div"> & {
  /** Lays out the row of actions, which is as wide as the card above it. */
  rowClassName: string
}

/**
 * The bar of next steps under a card, sticky so they stay in reach on a phone. Each dock sets the root's bottom
 * scroll padding to its own height, which keeps focused and scrolled-to content out from under it (WCAG 2.4.11).
 */
export function SessionDock({
  className,
  rowClassName,
  children,
  ...group
}: SessionDockProps): JSX.Element {
  return (
    <div
      role="group"
      {...group}
      className={cn(
        "@container sticky bottom-0 z-10 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-4 sm:pb-[max(1rem,env(safe-area-inset-bottom))]",
        className
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-xl gap-2 sm:gap-3",
          rowClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}
