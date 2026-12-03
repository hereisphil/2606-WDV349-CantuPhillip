import {
  useId,
  useRef,
  useState,
  type JSX,
  type ReactElement,
  type ReactNode,
} from "react"
import { useLocation } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"
import { Frown, Meh, Smile } from "lucide-react"
import {
  feedbackMoodSchema,
  MAX_FEEDBACK_LENGTH,
  type FeedbackMood,
} from "@workspace/schemas/api/feedback"
import { Button } from "@workspace/ui/components/button"
import {
  createDialogHandle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  type DialogHandle,
} from "@workspace/ui/components/dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import { useFormatters } from "@/lib/formatters"
import { submitFeedback } from "@/lib/queries"

const messages = {
  title: "Send feedback",
  description: "Tell us what works and what doesn't. We read every note.",
  close: "Close",
  message: "Your note",
  messageHint: "Up to {max} characters.",
  messageEmpty: "Write a note first.",
  aboutWord: "We'll include the word on screen.",
  mood: "How's it going? (optional)",
  cancel: "Cancel",
  send: "Send",
  sending: "Sending",
} as const

const moods: readonly {
  value: FeedbackMood
  label: string
  icon: typeof Smile
}[] = [
  { value: "unhappy", label: "Not great", icon: Frown },
  { value: "okay", label: "Okay", icon: Meh },
  { value: "happy", label: "Great", icon: Smile },
]

/** What a note from a study session is about: the course and the word on screen. */
export type FeedbackAbout = {
  courseId: string
  cardId: string | null
}

type FeedbackDialogProps = {
  /** Opens it from outside, as the account menu does. */
  handle?: DialogHandle
  /** A button that opens it, rendered in place, and what it says. */
  trigger?: ReactElement
  triggerContent?: ReactNode
  about?: FeedbackAbout
}

/**
 * "Send feedback" for beta testers (#243): a note, an optional face, and the
 * page it came from. The note stays typed while the dialog is closed.
 */
export function FeedbackDialog({
  handle: outerHandle,
  trigger,
  triggerContent,
  about,
}: FeedbackDialogProps): JSX.Element {
  const [ownHandle] = useState(createDialogHandle)
  const handle = outerHandle ?? ownHandle
  const formRef = useRef<HTMLFormElement>(null)
  const page = useLocation({ select: (location) => location.pathname })
  const { format, number } = useFormatters()
  const id = useId()
  const messageId = `${id}-message`
  const hintId = `${id}-hint`

  const send = useMutation({
    mutationFn: submitFeedback,
    onSuccess: () => {
      formRef.current?.reset()
      handle.close()
    },
  })

  const onSubmit = (form: HTMLFormElement): void => {
    const data = new FormData(form)
    const message = String(data.get("message") ?? "").trim()
    const field = form.elements.namedItem("message")
    if (message === "") {
      if (field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(messages.messageEmpty)
        field.reportValidity()
      }
      return
    }
    const mood = feedbackMoodSchema.safeParse(data.get("mood"))
    send.mutate({
      message,
      mood: mood.success ? mood.data : null,
      page,
      courseId: about?.courseId ?? null,
      cardId: about?.cardId ?? null,
    })
  }

  return (
    <Dialog handle={handle}>
      {trigger === undefined ? null : (
        <DialogTrigger handle={handle} render={trigger}>
          {triggerContent}
        </DialogTrigger>
      )}
      <DialogContent keepMounted closeLabel={messages.close}>
        <DialogHeader>
          <DialogTitle>{messages.title}</DialogTitle>
          <DialogDescription>{messages.description}</DialogDescription>
        </DialogHeader>
        <form
          ref={formRef}
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(event.currentTarget)
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor={messageId} className="text-sm font-semibold">
              {messages.message}
            </label>
            <textarea
              id={messageId}
              name="message"
              required
              rows={5}
              maxLength={MAX_FEEDBACK_LENGTH}
              aria-describedby={hintId}
              disabled={send.isPending}
              onInput={(event) => {
                event.currentTarget.setCustomValidity("")
              }}
              className="min-h-32 w-full resize-y rounded-lg border border-input bg-secondary px-3 py-2 text-base placeholder:text-muted-foreground disabled:opacity-50"
            />
            <p id={hintId} className="text-base text-muted-foreground">
              {format(messages.messageHint, {
                max: number(MAX_FEEDBACK_LENGTH),
              })}{" "}
              {about?.cardId ? messages.aboutWord : null}
            </p>
          </div>
          <fieldset className="flex flex-col gap-2" disabled={send.isPending}>
            <legend className="mb-2 text-sm font-semibold">
              {messages.mood}
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {moods.map(({ value, label, icon: Icon }) => (
                <label
                  key={value}
                  className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-border-strong px-2 py-2 text-center text-sm font-semibold has-checked:border-2 has-checked:border-primary has-checked:bg-sidebar-accent has-checked:text-sidebar-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <input
                    type="radio"
                    name="mood"
                    value={value}
                    className="sr-only"
                  />
                  <Icon aria-hidden="true" className="size-6" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" size="touch-lg" />}>
              {messages.cancel}
            </DialogClose>
            <Button
              type="submit"
              variant="cta"
              size="touch-lg"
              disabled={send.isPending}
            >
              {send.isPending ? (
                <>
                  <Spinner />
                  {messages.sending}
                </>
              ) : (
                messages.send
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
