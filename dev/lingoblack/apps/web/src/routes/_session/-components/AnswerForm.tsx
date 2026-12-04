import { useCallback, useId, useRef, useState, type JSX } from "react"
import { flushSync } from "react-dom"
import { ArrowRight } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useFormatters } from "@/lib/formatters"
import { AccentBar } from "./AccentBar"
import { promptIds } from "./prompt-ids"

const messages = {
  label: "Your answer",
  // Short enough for a phone next to Submit; the card already asks for the meaning.
  placeholder: "Type in {language}…",
  submit: "Submit",
  hint: "Press Enter to submit",
} as const

type AnswerFormProps = {
  /** BCP 47 tag the learner types in. */
  answerLanguage: string
  /** Called with the trimmed answer; never with a blank one. */
  onSubmit: (answer: string) => void
}

/**
 * Where the learner types the answer, with an accent bar for languages that need one (#247).
 * Checked by `@workspace/core`'s Evaluator. Mount one per card: it takes focus when it appears.
 */
export function AnswerForm({
  answerLanguage,
  onSubmit,
}: AnswerFormProps): JSX.Element {
  const { format, languageName } = useFormatters()
  const inputId = useId()
  const hintId = useId()
  const [value, setValue] = useState("")
  const answer = value.trim()
  const inputRef = useRef<HTMLInputElement | null>(null)
  // Takes focus as a typing card appears, so the learner can answer at once. Stable, so React
  // calls it once per mount. No scrolling: the study session scrolls the term into view.
  const focusOnMount = useCallback((input: HTMLInputElement | null) => {
    inputRef.current = input
    input?.focus({ preventScroll: true })
  }, [])

  /** Puts an accent bar character in place of the selection, and the caret after it. */
  function insert(character: string): void {
    const input = inputRef.current
    if (input === null) {
      return
    }
    const start = input.selectionStart ?? value.length
    const end = input.selectionEnd ?? start
    // Rendered now, so the caret can be placed in the new value.
    flushSync(() => {
      setValue(value.slice(0, start) + character + value.slice(end))
    })
    const caret = start + character.length
    // A key reached with Tab took focus; the learner carries on typing in the field.
    input.focus({ preventScroll: true })
    input.setSelectionRange(caret, caret)
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault()
        if (answer !== "") {
          onSubmit(answer)
        }
      }}
    >
      <label
        htmlFor={inputId}
        className="text-sm font-semibold text-foreground"
      >
        {messages.label}
      </label>
      <div className="flex gap-2">
        <Input
          id={inputId}
          ref={focusOnMount}
          // `lang` sets the spell-check and keyboard language for what the learner types.
          lang={answerLanguage}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
          }}
          placeholder={format(messages.placeholder, {
            language: languageName(answerLanguage),
          })}
          // Focus lands here first, so screen readers also read the question and the term.
          aria-describedby={`${promptIds.instruction} ${promptIds.term} ${hintId}`}
          // Autocorrect would "fix" the very mistakes the Evaluator should see.
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          className="h-12 rounded-lg px-3.5 text-base md:text-base"
        />
        {/* Disabled while blank, which also stops Enter from submitting nothing. */}
        <Button
          type="submit"
          disabled={answer === ""}
          size="touch-lg"
          className="shrink-0 px-4 font-semibold sm:px-5"
        >
          {messages.submit}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
      <AccentBar language={answerLanguage} onInsert={insert} />
      {/* Only shown with a mouse or trackpad: touch keyboards have their own submit key. Still read to screen readers. */}
      <p
        id={hintId}
        className="hidden text-base text-muted-foreground pointer-fine:block"
      >
        {messages.hint}
      </p>
    </form>
  )
}
