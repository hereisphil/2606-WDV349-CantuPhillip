import type { AnswerOutcome } from "@workspace/core/srs/outcome"

/** First-person answers to "Did you know it?", never grade names (Forgot, Hard…). The session and the homepage demo share them. */
export const outcomeAnswers = {
  missed: "No, I didn't",
  tough: "I think so",
  got_it: "Yes, I knew it",
  easy: "Yes, easily",
} as const satisfies Record<AnswerOutcome, string>

/** Under each answer: when the word comes back. `time` is "in 5 days", "in 14 hours"… */
export const outcomeDue = "Back {time}"
