import type { JSX } from "react"
import { Check, CircleAlert } from "lucide-react"
import {
  NEW_WORDS_PER_DAY_CHOICES,
  type DesiredRetention,
  type NewWordsPerDay,
} from "@workspace/schemas/api/settings"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { ApiError } from "@/lib/api"
import { useFormatters } from "@/lib/formatters"

/** The controls and copy Learning Settings (#249) and a course's settings (#315) share. */
export const settingMessages = {
  newWords: {
    legend: "New words a day",
    hint: "How many new words each course gives you a day.",
  },
  autoPlay: {
    label: "Play words automatically",
    hint: "Each word plays aloud when its card comes up.",
    offHint: "You can always press the speaker to hear a word.",
  },
  retention: {
    legend: "Review goal",
    hint: "How many words you want to remember when they come back.",
    later: "A new goal applies from your next answer.",
    choices: {
      "0.85": {
        title: "Casual",
        body: "Far fewer reviews. More words slip away between them.",
      },
      "0.9": {
        title: "Balanced",
        body: "A good fit for most learners.",
      },
      "0.95": {
        title: "Exam prep",
        body: "Many more reviews, so almost nothing slips away.",
      },
    },
    // `percent` is "90%": the words remembered when they come back.
    remembered: "Remember about {percent}",
  },
  isDefault: "Default",
  on: "On",
  off: "Off",
  saving: "Saving…",
  saved: "Saved",
  failed: {
    RATE_LIMITED: "That's a lot of changes. Wait a minute, then try again.",
    other: "That didn't save. Check your connection, then try again.",
  },
} as const

export function retentionKey(
  retention: DesiredRetention
): keyof typeof settingMessages.retention.choices {
  return String(retention) as keyof typeof settingMessages.retention.choices
}

/** Four boxes, 5 to 20, one of them chosen. */
export function NewWordsChoices({
  name,
  checked,
  onChange,
}: {
  name: string
  checked: NewWordsPerDay
  onChange: (choice: NewWordsPerDay) => void
}): JSX.Element {
  const { number } = useFormatters()

  return (
    <div className="mt-4 grid grid-cols-4 gap-2">
      {NEW_WORDS_PER_DAY_CHOICES.map((choice) => (
        <label
          key={choice}
          className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong px-2 py-2 text-center text-base font-semibold has-checked:border-2 has-checked:border-primary has-checked:bg-sidebar-accent has-checked:text-sidebar-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          <input
            type="radio"
            name={name}
            value={choice}
            checked={checked === choice}
            onChange={() => {
              onChange(choice)
            }}
            className="sr-only"
          />
          {number(choice)}
        </label>
      ))}
    </div>
  )
}

/**
 * A setting that is on or off. `label` must carry `${id}-heading`, and the
 * hint below it `${id}-hint`, which the switch reads.
 */
export function SettingSwitch({
  id,
  label,
  checked,
  onChange,
  describedBy = `${id}-hint`,
}: {
  id: string
  label: JSX.Element
  checked: boolean
  onChange: (checked: boolean) => void
  /** The hint's id, when it isn't `${id}-hint`. */
  describedBy?: string
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4">
      {label}
      <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-3">
        {/* The switch's state is announced; the word is for sighted learners. */}
        <span aria-hidden="true" className="text-sm font-semibold">
          {checked ? settingMessages.on : settingMessages.off}
        </span>
        <span className="relative flex h-7 w-12 items-center rounded-full border-2 border-border-strong bg-card p-0.5 has-checked:justify-end has-checked:border-primary has-checked:bg-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
          <input
            type="checkbox"
            role="switch"
            checked={checked}
            aria-labelledby={`${id}-heading`}
            aria-describedby={describedBy}
            onChange={(event) => {
              onChange(event.target.checked)
            }}
            // Over the whole track, unseen: focus scrolls the whole switch into view, and a tap anywhere on it counts.
            className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
          />
          <span className="size-5 rounded-full bg-border-strong peer-checked:bg-primary-foreground" />
        </span>
      </label>
    </div>
  )
}

export type Choice<T> = {
  value: T
  title: string
  body: string
  /** A short line under the title, such as "Remember about 90%". */
  detail?: string
  isDefault: boolean
}

/**
 * Radio cards, one under another, each with a title and a sentence. The title
 * names the radio; the sentence describes it.
 */
export function ChoiceList<T extends string | number>({
  id,
  legend,
  hint,
  choices,
  checked,
  onChange,
}: {
  id: string
  legend: string
  hint: string
  choices: readonly Choice<T>[]
  checked: T
  onChange: (value: T) => void
}): JSX.Element {
  return (
    <fieldset aria-describedby={`${id}-hint`}>
      <legend id={`${id}-heading`}>
        <Heading level={2} size="3">
          {legend}
        </Heading>
      </legend>
      <Text id={`${id}-hint`} className="mt-1">
        {hint}
      </Text>
      <div className="mt-4 flex flex-col gap-2">
        {choices.map((choice) => {
          const key = `${id}-${String(choice.value)}`
          return (
            <label
              key={key}
              className="group flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border-strong p-3 outline-primary has-checked:bg-sidebar-accent has-checked:text-sidebar-accent-foreground has-checked:outline-2 has-checked:-outline-offset-1 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name={id}
                value={String(choice.value)}
                checked={checked === choice.value}
                aria-labelledby={
                  choice.isDefault
                    ? `${key}-title ${key}-default`
                    : `${key}-title`
                }
                aria-describedby={
                  choice.detail === undefined
                    ? `${key}-body`
                    : `${key}-detail ${key}-body`
                }
                onChange={() => {
                  onChange(choice.value)
                }}
                className="sr-only"
              />
              {/* The dot shows which is chosen by shape, not by color alone. */}
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-border-strong group-has-checked:border-primary"
              >
                <span className="size-2.5 rounded-full bg-primary opacity-0 group-has-checked:opacity-100" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span id={`${key}-title`} className="text-base font-semibold">
                    {choice.title}
                  </span>
                  {choice.isDefault ? (
                    <span
                      id={`${key}-default`}
                      className="text-sm font-semibold"
                    >
                      ({settingMessages.isDefault})
                    </span>
                  ) : null}
                </span>
                {choice.detail === undefined ? null : (
                  <span
                    id={`${key}-detail`}
                    className="text-base font-semibold"
                  >
                    {choice.detail}
                  </span>
                )}
                <span id={`${key}-body`} className="text-base">
                  {choice.body}
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

/** What `SaveStatus` reads of a save: a TanStack Query mutation fits. */
export type SaveState = {
  isPending: boolean
  isSuccess: boolean
  isError: boolean
  error: Error | null
}

/** A quiet word that a change saved, or why it didn't. */
export function SaveStatus({ save }: { save: SaveState }): JSX.Element {
  // A line kept for it, so "Saved" never pushes the next card from under the pointer.
  return (
    <div className="mt-3 min-h-7">
      <p
        role="status"
        className="flex items-center gap-2 text-base text-muted-foreground"
      >
        {save.isPending ? settingMessages.saving : null}
        {save.isSuccess ? (
          <>
            <Check aria-hidden="true" className="size-5 text-success" />
            {settingMessages.saved}
          </>
        ) : null}
      </p>
      {save.isError ? (
        <p
          role="alert"
          className="flex items-start gap-2 text-base text-destructive"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {save.error instanceof ApiError && save.error.code === "RATE_LIMITED"
            ? settingMessages.failed.RATE_LIMITED
            : settingMessages.failed.other}
        </p>
      ) : null}
    </div>
  )
}
