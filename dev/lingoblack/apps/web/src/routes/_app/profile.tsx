import type { JSX, ReactNode } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Heading } from "@workspace/ui/components/heading"
import { BRAND } from "@workspace/schemas/brand"
import { useViewer } from "@/components/session-provider"
import { useFormatters } from "@/lib/formatters"
import type { ViewerPlan } from "@/lib/queries"
import { NameSection } from "./-components/NameForm"
import { PasswordSection } from "./-components/PasswordForm"

const messages = {
  title: `Profile · ${BRAND.name}`,
  heading: "Your profile",
  account: "Account",
  email: "Email",
  // Changing it safely needs a verification email (#175).
  emailNote: "You can't change your email yet.",
  plan: "Plan",
  plans: {
    free: "Free during the beta",
    pro: "Pro",
  } satisfies Record<ViewerPlan, string>,
  joined: "Joined",
} as const

// The dashboard's gutters, so the heading sits where the greeting does.
const pageClass =
  "flex max-w-2xl flex-col gap-4 px-4 pt-4 pb-8 sm:gap-6 sm:px-6 sm:pt-8"
const cardClass =
  "@container rounded-xl border bg-card p-4 shadow-xs sm:p-6 dark:shadow-none"

export const Route = createFileRoute("/_app/profile")({
  head: () => ({ meta: [{ title: messages.title }] }),
  component: Profile,
})

/** The learner's account: who they are here, and what they can change (#244). */
function Profile(): JSX.Element {
  return (
    <div className={pageClass}>
      <Heading>{messages.heading}</Heading>
      <AccountDetails />
      <NameSection className={cardClass} />
      <PasswordSection className={cardClass} />
    </div>
  )
}

function AccountDetails(): JSX.Element {
  const viewer = useViewer()
  const { day } = useFormatters()

  return (
    <section aria-labelledby="account-heading" className={cardClass}>
      <Heading id="account-heading" level={2} size="3">
        {messages.account}
      </Heading>
      <dl className="mt-4 grid gap-4 @[30rem]:grid-cols-[8rem_1fr]">
        <Detail term={messages.email}>
          <span className="break-words">{viewer.email}</span>
          <span className="block text-muted-foreground">
            {messages.emailNote}
          </span>
        </Detail>
        <Detail term={messages.plan}>{messages.plans[viewer.plan]}</Detail>
        <Detail term={messages.joined}>
          <time dateTime={viewer.joinedAt}>
            {day(new Date(viewer.joinedAt))}
          </time>
        </Detail>
      </dl>
    </section>
  )
}

/** One row of the account details: a short label, then its value. */
function Detail({
  term,
  children,
}: {
  term: string
  children: ReactNode
}): JSX.Element {
  return (
    <div className="grid gap-1 @[30rem]:col-span-2 @[30rem]:grid-cols-subgrid @[30rem]:items-baseline">
      <dt className="text-sm font-semibold">{term}</dt>
      <dd className="min-w-0 text-base">{children}</dd>
    </div>
  )
}
