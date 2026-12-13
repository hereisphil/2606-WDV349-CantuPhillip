import type { JSX } from "react"
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  type UseMutationResult,
} from "@tanstack/react-query"
import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"
import { Check, CircleAlert } from "lucide-react"
import { BRAND } from "@workspace/schemas/brand"
import {
  learnerSettingsSchema,
  NEW_WORDS_PER_DAY_CHOICES,
  type LearnerSettings,
} from "@workspace/schemas/api/settings"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { LoadErrorCard } from "@/components/load-error-card"
import { ApiError } from "@/lib/api"
import { useFormatters } from "@/lib/formatters"
import {
  refetchAfterSettings,
  saveSettings,
  settingsQuery,
} from "@/lib/queries"
import {
  accountCardClass as cardClass,
  accountPageClass as pageClass,
} from "./-components/account-layout"

const messages = {
  title: `Learning Settings · ${BRAND.name}`,
  heading: "Learning Settings",
  intro: "Changes save as soon as you make them.",
  newWords: {
    legend: "New words a day",
    hint: "How many new words each course gives you a day.",
  },
  autoPlay: {
    label: "Play words automatically",
    hint: "Each word plays aloud when its card comes up.",
    offHint: "You can always press the speaker to hear a word.",
  },
  // #134: for a class, where the answers are a tab away.
  classroomMode: {
    label: "Classroom mode",
    hint: "Your session pauses and hides the card whenever you leave this window.",
    offHint:
      "You can always pause a session yourself, with Pause or the P key.",
  },
  on: "On",
  off: "Off",
  saving: "Saving…",
  saved: "Saved",
  failed: {
    RATE_LIMITED: "That's a lot of changes. Wait a minute, then try again.",
    other: "That didn't save. Check your connection, then try again.",
  },
  loadError: {
    heading: "We couldn't load your settings",
    body: "Check your connection, then try again.",
    retry: "Try again",
  },
} as const

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: messages.title }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery),
  component: Settings,
  errorComponent: SettingsError,
})

/** Learning Settings (#249): new words a day, whether words play on their own, and Classroom mode (#134). */
function Settings(): JSX.Element {
  const { data: settings } = useSuspenseQuery(settingsQuery)

  return (
    <div className={pageClass}>
      <div className="flex flex-col gap-2">
        <Heading>{messages.heading}</Heading>
        <Text variant="muted">{messages.intro}</Text>
      </div>
      <NewWordsSection settings={settings} />
      <SwitchSection settings={settings} setting="autoPlay" />
      <SwitchSection settings={settings} setting="classroomMode" />
    </div>
  )
}

type SaveMutation = UseMutationResult<LearnerSettings, Error, LearnerSettings>

/**
 * Saves both settings, showing the change at once. The dashboard's counts are
 * fetched again, since they follow new words a day.
 */
function useSaveSettings(): SaveMutation {
  const queryClient = useQueryClient()
  const { queryKey } = settingsQuery
  return useMutation({
    mutationFn: saveSettings,
    // Shown at once, like feedback: a learner tries again with one tap.
    retry: false,
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData(queryKey)
      queryClient.setQueryData(queryKey, next)
      return { previous }
    },
    onError: (_error, next, context) => {
      // Only undo if nothing newer has been chosen since.
      const shown = queryClient.getQueryData(queryKey)
      if (context?.previous !== undefined && sameSettings(shown, next)) {
        queryClient.setQueryData(queryKey, context.previous)
      }
    },
    onSuccess: async (saved) => {
      queryClient.setQueryData(queryKey, saved)
      await refetchAfterSettings(queryClient)
    },
  })
}

// Every setting the schema has, so a new one is compared without a change here.
const settingKeys = learnerSettingsSchema.keyof().options

function sameSettings(
  a: LearnerSettings | undefined,
  b: LearnerSettings
): boolean {
  return a !== undefined && settingKeys.every((key) => a[key] === b[key])
}

function NewWordsSection({
  settings,
}: {
  settings: LearnerSettings
}): JSX.Element {
  const save = useSaveSettings()
  const { number } = useFormatters()

  return (
    <section aria-labelledby="new-words-heading" className={cardClass}>
      <fieldset aria-describedby="new-words-hint">
        <legend id="new-words-heading">
          <Heading level={2} size="3">
            {messages.newWords.legend}
          </Heading>
        </legend>
        <Text id="new-words-hint" className="mt-1">
          {messages.newWords.hint}
        </Text>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {NEW_WORDS_PER_DAY_CHOICES.map((choice) => (
            <label
              key={choice}
              className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong px-2 py-2 text-center text-base font-semibold has-checked:border-2 has-checked:border-primary has-checked:bg-sidebar-accent has-checked:text-sidebar-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="newWordsPerDay"
                value={choice}
                checked={settings.newWordsPerDay === choice}
                onChange={() => {
                  save.mutate({ ...settings, newWordsPerDay: choice })
                }}
                className="sr-only"
              />
              {number(choice)}
            </label>
          ))}
        </div>
      </fieldset>
      <SaveStatus save={save} />
    </section>
  )
}

/** The settings that are on or off, each a switch with what it does. */
type SwitchSetting = "autoPlay" | "classroomMode"

const switchIds = {
  autoPlay: { heading: "auto-play-heading", hint: "auto-play-hint" },
  classroomMode: {
    heading: "classroom-mode-heading",
    hint: "classroom-mode-hint",
  },
} as const satisfies Record<SwitchSetting, { heading: string; hint: string }>

function SwitchSection({
  settings,
  setting,
}: {
  settings: LearnerSettings
  setting: SwitchSetting
}): JSX.Element {
  const save = useSaveSettings()
  const copy = messages[setting]
  const ids = switchIds[setting]
  const on = settings[setting]

  return (
    <section aria-labelledby={ids.heading} className={cardClass}>
      <div className="flex items-center justify-between gap-4">
        <Heading id={ids.heading} level={2} size="3">
          {copy.label}
        </Heading>
        <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-3">
          {/* The switch's state is announced; the word is for sighted learners. */}
          <span aria-hidden="true" className="text-sm font-semibold">
            {on ? messages.on : messages.off}
          </span>
          <span className="relative flex h-7 w-12 items-center rounded-full border-2 border-border-strong bg-card p-0.5 has-checked:justify-end has-checked:border-primary has-checked:bg-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
            <input
              type="checkbox"
              role="switch"
              checked={on}
              aria-labelledby={ids.heading}
              aria-describedby={ids.hint}
              onChange={(event) => {
                save.mutate({ ...settings, [setting]: event.target.checked })
              }}
              // Over the whole track, unseen: focus scrolls the whole switch into view, and a tap anywhere on it counts.
              className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
            />
            <span className="size-5 rounded-full bg-border-strong peer-checked:bg-primary-foreground" />
          </span>
        </label>
      </div>
      <div id={ids.hint} className="mt-1">
        <Text>{copy.hint}</Text>
        {on ? null : <Text>{copy.offHint}</Text>}
      </div>
      <SaveStatus save={save} />
    </section>
  )
}

/** A quiet word that a change saved, or why it didn't. */
function SaveStatus({ save }: { save: SaveMutation }): JSX.Element {
  // A line kept for it, so "Saved" never pushes the next card from under the pointer.
  return (
    <div className="mt-3 min-h-7">
      <p
        role="status"
        className="flex items-center gap-2 text-base text-muted-foreground"
      >
        {save.isPending ? messages.saving : null}
        {save.isSuccess ? (
          <>
            <Check aria-hidden="true" className="size-5 text-success" />
            {messages.saved}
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
            ? messages.failed.RATE_LIMITED
            : messages.failed.other}
        </p>
      ) : null}
    </div>
  )
}

function SettingsError({ reset }: ErrorComponentProps): JSX.Element {
  return (
    <div className={pageClass}>
      <LoadErrorCard
        heading={messages.loadError.heading}
        body={messages.loadError.body}
        retry={{ label: messages.loadError.retry, reset }}
        // As wide as the settings cards it stands in for.
        className="max-w-none"
      />
    </div>
  )
}
