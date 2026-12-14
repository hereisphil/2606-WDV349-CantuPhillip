import type { JSX } from "react"
import {
  useMutation,
  useQuery,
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
  DEFAULT_LEARNER_SETTINGS,
  DESIRED_RETENTION_CHOICES,
  GRADING_MODE_CHOICES,
  learnerSettingsSchema,
  NEW_WORDS_PER_DAY_CHOICES,
  type DesiredRetention,
  type GradingModeData,
  type LearnerSettings,
} from "@workspace/schemas/api/settings"
import { languageSubtag } from "@workspace/schemas/locale/language-tag"
import { Heading } from "@workspace/ui/components/heading"
import { Text } from "@workspace/ui/components/text"
import { LoadErrorCard } from "@/components/load-error-card"
import { ApiError } from "@/lib/api"
import { useFormatters } from "@/lib/formatters"
import { learningLanguages } from "@/lib/learning-languages"
import {
  coursesQuery,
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
  // Plain words for the grading modes (#133). Never FSRS's grade names here.
  grading: {
    legend: "How you grade words",
    hint: "After each answer, you say how it went.",
    choices: {
      assistive: {
        title: "Guided",
        body: "Your answer settles most of it. You choose only when it can't.",
      },
      simple: {
        title: "Simple",
        body: "Two choices every time: Missed it or Got it.",
      },
      full: {
        title: "Detailed",
        body: "Four choices after every word, from Missed it to Easy.",
      },
    },
  },
  fsrsNames: {
    label: "Use classic flashcard button names",
    hint: "The buttons say Again, Hard, Good and Easy, as in Anki.",
  },
  // #147: per language, so a learner can be strict in one and not another.
  strictSpelling: {
    label: "Strict spelling",
    hint: "Words you type must be written exactly. Accents, capitals and punctuation all count.",
    later:
      "A word you remember still counts as remembered. Its spelling is practiced on its own.",
    none: "Add a course, then choose strict spelling for its language.",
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
  loadError: {
    heading: "We couldn't load your settings",
    body: "Check your connection, then try again.",
    retry: "Try again",
  },
} as const

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: messages.title }] }),
  loader: async ({ context }) => {
    // The courses name the languages strict spelling can be chosen for. Without them, settings still load.
    const courses = context.queryClient
      .ensureQueryData(coursesQuery)
      .catch(() => [])
    const [settings] = await Promise.all([
      context.queryClient.ensureQueryData(settingsQuery),
      courses,
    ])
    return settings
  },
  component: Settings,
  errorComponent: SettingsError,
})

/** Learning Settings (#249): new words a day, auto-play, Classroom mode (#134), grading (#133) and strict spelling (#147). */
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
      <GradingSection settings={settings} />
      <StrictSpellingSection settings={settings} />
      <RetentionSection settings={settings} />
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
  // Strict spelling is a list: compared by what it holds.
  return (
    a !== undefined &&
    settingKeys.every(
      (key) => JSON.stringify(a[key]) === JSON.stringify(b[key])
    )
  )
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

/** Each switch's id: its heading is `${id}-heading`, its hint `${id}-hint`. */
const switchIds = {
  autoPlay: "auto-play",
  classroomMode: "classroom-mode",
} as const satisfies Record<SwitchSetting, string>

function SwitchSection({
  settings,
  setting,
}: {
  settings: LearnerSettings
  setting: SwitchSetting
}): JSX.Element {
  const save = useSaveSettings()
  const copy = messages[setting]
  const id = switchIds[setting]
  const on = settings[setting]

  return (
    <section aria-labelledby={`${id}-heading`} className={cardClass}>
      <SettingSwitch
        id={id}
        label={
          <Heading id={`${id}-heading`} level={2} size="3">
            {copy.label}
          </Heading>
        }
        checked={on}
        onChange={(checked) => {
          save.mutate({ ...settings, [setting]: checked })
        }}
      />
      <div id={`${id}-hint`} className="mt-1">
        <Text>{copy.hint}</Text>
        {on ? null : <Text>{copy.offHint}</Text>}
      </div>
      <SaveStatus save={save} />
    </section>
  )
}

/**
 * A setting that is on or off. `label` must carry `${id}-heading`, and the
 * hint below it `${id}-hint`, which the switch reads.
 */
function SettingSwitch({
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
          {checked ? messages.on : messages.off}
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

/** Guided, simple or detailed grading (#133), and the switch for classic button names. */
function GradingSection({
  settings,
}: {
  settings: LearnerSettings
}): JSX.Element {
  const save = useSaveSettings()

  return (
    <section aria-labelledby="grading-heading" className={cardClass}>
      <ChoiceList
        id="grading"
        legend={messages.grading.legend}
        hint={messages.grading.hint}
        choices={GRADING_MODE_CHOICES.map((mode) => ({
          value: mode,
          ...messages.grading.choices[mode],
          isDefault: mode === DEFAULT_LEARNER_SETTINGS.gradingMode,
        }))}
        checked={settings.gradingMode}
        onChange={(gradingMode: GradingModeData) => {
          save.mutate({ ...settings, gradingMode })
        }}
      />
      <div className="mt-6 border-t pt-4">
        <SettingSwitch
          id="fsrs-names"
          label={
            <h3 id="fsrs-names-heading" className="text-base font-semibold">
              {messages.fsrsNames.label}
            </h3>
          }
          checked={settings.showFsrsNames}
          onChange={(showFsrsNames) => {
            save.mutate({ ...settings, showFsrsNames })
          }}
        />
        <Text id="fsrs-names-hint" className="mt-1">
          {messages.fsrsNames.hint}
        </Text>
      </div>
      <SaveStatus save={save} />
    </section>
  )
}

/**
 * Strict spelling (#147): a switch for each language the learner studies, and any
 * already chosen. Off by default, and never worked out from the interface language.
 */
function StrictSpellingSection({
  settings,
}: {
  settings: LearnerSettings
}): JSX.Element {
  const save = useSaveSettings()
  const { languageName } = useFormatters()
  const { data: courses = [] } = useQuery(coursesQuery)
  const strict = settings.strictSpelling
  const languages = [
    ...new Set([...learningLanguages(courses).map(languageSubtag), ...strict]),
  ]

  return (
    <section aria-labelledby="strict-spelling-heading" className={cardClass}>
      <Heading id="strict-spelling-heading" level={2} size="3">
        {messages.strictSpelling.label}
      </Heading>
      <div id="strict-spelling-hint" className="mt-1">
        <Text>{messages.strictSpelling.hint}</Text>
        <Text>{messages.strictSpelling.later}</Text>
      </div>
      {languages.length === 0 ? (
        <Text className="mt-4">{messages.strictSpelling.none}</Text>
      ) : (
        <ul className="mt-4 flex flex-col divide-y border-t">
          {languages.map((language) => (
            <li key={language} className="py-2">
              <SettingSwitch
                id={`strict-spelling-${language}`}
                label={
                  <h3
                    id={`strict-spelling-${language}-heading`}
                    className="text-base font-semibold"
                  >
                    {languageName(language)}
                  </h3>
                }
                checked={strict.includes(language)}
                describedBy="strict-spelling-hint"
                onChange={(checked) => {
                  save.mutate({
                    ...settings,
                    strictSpelling: checked
                      ? [...strict, language]
                      : strict.filter((other) => other !== language),
                  })
                }}
              />
            </li>
          ))}
        </ul>
      )}
      <SaveStatus save={save} />
    </section>
  )
}

/** The review goal (#133): FSRS's desired retention, in words remembered. */
function RetentionSection({
  settings,
}: {
  settings: LearnerSettings
}): JSX.Element {
  const save = useSaveSettings()
  const { format, percent } = useFormatters()

  return (
    <section aria-labelledby="retention-heading" className={cardClass}>
      <ChoiceList
        id="retention"
        legend={messages.retention.legend}
        hint={messages.retention.hint}
        choices={DESIRED_RETENTION_CHOICES.map((retention) => ({
          value: retention,
          ...messages.retention.choices[retentionKey(retention)],
          detail: format(messages.retention.remembered, {
            percent: percent(retention),
          }),
          isDefault: retention === DEFAULT_LEARNER_SETTINGS.desiredRetention,
        }))}
        checked={settings.desiredRetention}
        onChange={(desiredRetention: DesiredRetention) => {
          save.mutate({ ...settings, desiredRetention })
        }}
      />
      <Text className="mt-3">{messages.retention.later}</Text>
      <SaveStatus save={save} />
    </section>
  )
}

function retentionKey(
  retention: DesiredRetention
): keyof typeof messages.retention.choices {
  return String(retention) as keyof typeof messages.retention.choices
}

type Choice<T> = {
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
function ChoiceList<T extends string | number>({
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
                      ({messages.isDefault})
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
