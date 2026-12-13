import { BRAND } from "@workspace/schemas/brand"

/** The account emails LingoBlack sends (#175). Transactional only: no promotions. */
export type AccountEmailKind =
  "verify" | "reset" | "existingAccount" | "welcome"

/** The app languages an email can be written in (`uiLocale`, docs/i18n.md). */
type EmailLocale = "en" | "es-419"

/**
 * One email's copy. `{brand}` is the product's name, never translated.
 * Each line is one paragraph; `action` is the button, which opens `{url}`.
 */
export type EmailTemplate = {
  subject: string
  preview: string
  lines: readonly string[]
  action: string
  after: readonly string[]
  /** Under the button, before the link written out. */
  linkHelp: string
}

type LocaleCopy = {
  linkHelp: string
  emails: Record<AccountEmailKind, Omit<EmailTemplate, "linkHelp">>
}

const enEmails: LocaleCopy["emails"] = {
  verify: {
    subject: "Confirm your email for {brand}",
    preview: "One tap and your account is ready.",
    lines: [
      "Thanks for joining {brand}!",
      "Tap the button to confirm your email address.",
    ],
    action: "Confirm my email",
    after: [
      "The link works for one hour.",
      "Didn't sign up? You can ignore this email.",
    ],
  },
  reset: {
    subject: "Reset your {brand} password",
    preview: "Choose a new password for your account.",
    lines: [
      "Someone asked to reset your {brand} password.",
      "Tap the button to choose a new one.",
    ],
    action: "Choose a new password",
    after: [
      "The link works for one hour.",
      "Didn't ask for this? Ignore this email. Your password stays the same.",
    ],
  },
  existingAccount: {
    subject: "Someone tried to sign up with your email",
    preview: "You already have a {brand} account.",
    lines: [
      "Someone tried to create a {brand} account with this email.",
      "You already have one, so nothing changed.",
      "Forgot your password? You can choose a new one.",
    ],
    action: "Reset my password",
    after: ["Wasn't you? You can ignore this email."],
  },
  welcome: {
    subject: "Welcome to {brand}!",
    preview: "Your email is confirmed. Your first words are waiting.",
    lines: [
      "Your email is confirmed. Welcome to {brand}!",
      "Every word comes with a picture and a short story.",
      "Each word comes back right before you would forget it.",
      "A few minutes a day is enough.",
    ],
    action: "Go to my courses",
    after: ["See you soon!"],
  },
}

const en: LocaleCopy = {
  linkHelp: "Button not working? Paste this link into your browser:",
  emails: enEmails,
}

/**
 * Copy by locale. A locale without its own copy gets English, so `es-419`
 * is added here as one more entry, with no change anywhere else.
 */
const templates: Partial<Record<EmailLocale, LocaleCopy>> = { en }

/** The values a template's `{placeholders}` take. */
const values: Record<string, string> = { brand: BRAND.name }

function fill(text: string): string {
  return text.replace(
    /\{(\w+)\}/g,
    (match, key: string) => values[key] ?? match
  )
}

/** `kind`'s copy in `locale`, placeholders filled, or English. */
export function emailCopy(
  kind: AccountEmailKind,
  locale: string | null | undefined
): EmailTemplate {
  const copy = templates[locale as EmailLocale] ?? en
  const template = copy.emails[kind]
  return {
    subject: fill(template.subject),
    preview: fill(template.preview),
    lines: template.lines.map(fill),
    action: fill(template.action),
    after: template.after.map(fill),
    linkHelp: fill(copy.linkHelp),
  }
}
