import { useEffect, useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { SessionReview } from "@workspace/core/study/session-reducer"
import {
  MAX_REVIEWS_PER_REQUEST,
  type ReviewSubmission,
} from "@workspace/schemas/srs/review"
import { ApiError } from "@/lib/api"
import {
  catalogQuery,
  coursesQuery,
  historyQuery,
  sessionQuery,
  submitReviews,
} from "@/lib/queries"

type SaveReviews = {
  /** Some reviews could not be saved, even after retrying. */
  failed: boolean
  /** Tries the unsaved reviews again. */
  retry: () => void
}

/** What a review is sent as: its id, reused on retries, and who made it. */
type Pinned = { reviewId: string; learnerId: string | undefined }

/**
 * Saves each review as it settles. Its `reviewId` is reused on retries so the API never counts it twice.
 * Reviews are tracked by object, not position, because "Study these words again" starts a fresh list.
 */
export function useSaveReviews(
  reviews: readonly SessionReview[],
  { enabled }: { enabled: boolean }
): SaveReviews {
  const queryClient = useQueryClient()
  const pins = useRef(new WeakMap<SessionReview, Pinned>())
  // Saved, or dropped because whoever made them has signed out.
  const done = useRef(new WeakSet<SessionReview>())

  const { mutate, isPending, isError, reset } = useMutation({
    // The response is ignored: the dashboard refetches its own counts below.
    mutationFn: submitReviews,
    // Runs even if the learner has left the page, so the dashboard is fresh
    // by the time it opens.
    onSuccess: () =>
      Promise.all(
        // A first review adds its course, so the catalog's "Added" changes too.
        [
          coursesQuery.queryKey,
          historyQuery.queryKey,
          catalogQuery.queryKey,
        ].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey, refetchType: "all" })
        )
      ),
  })

  useEffect(() => {
    if (!enabled || isPending || isError) return
    const pending = reviews.filter((review) => !done.current.has(review))
    const pinOf = (review: SessionReview): Pinned => {
      let pin = pins.current.get(review)
      if (pin === undefined) {
        // Who is signed in as the review settles, which a sign-in in
        // another tab can change before it saves.
        const learnerId = queryClient.getQueryData(sessionQuery.queryKey)?.id
        pin = { reviewId: crypto.randomUUID(), learnerId }
        pins.current.set(review, pin)
      }
      return pin
    }
    const first = pending[0]
    if (first === undefined) return
    const { learnerId } = pinOf(first)
    // One learner a request, and at most the API's limit. The rest go once
    // these save.
    const unsaved = pending
      .filter((review) => pinOf(review).learnerId === learnerId)
      .slice(0, MAX_REVIEWS_PER_REQUEST)

    const [head, ...rest] = unsaved.map((review): ReviewSubmission => ({
      reviewId: pinOf(review).reviewId,
      cardId: review.cardId,
      outcome: review.outcome,
      exercise: review.exercise,
      reviewedAt: review.reviewedAt,
      durationMs: review.durationMs,
    }))
    if (head === undefined) return
    const finish = (): void => {
      for (const review of unsaved) done.current.add(review)
    }
    mutate(
      { reviews: [head, ...rest], learnerId },
      {
        onSuccess: finish,
        // Signed out, or someone else signed in since: never theirs to save,
        // and no use retrying. The app sends the learner to sign in.
        onError: (error) => {
          if (error instanceof ApiError && error.code === "UNAUTHORIZED") {
            finish()
            reset()
          }
        },
      }
    )
  }, [enabled, isPending, isError, reviews, mutate, reset, queryClient])

  return { failed: isError, retry: reset }
}
