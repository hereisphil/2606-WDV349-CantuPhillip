import { describe, expect, it } from "vitest"

import { emailCopy, type AccountEmailKind } from "./messages"
import { renderEmail } from "./render"

const KINDS: AccountEmailKind[] = [
  "verify",
  "reset",
  "existingAccount",
  "welcome",
]

/** Every line of copy one email has. */
function linesOf(kind: AccountEmailKind): string[] {
  const copy = emailCopy(kind, "en")
  return [
    copy.subject,
    copy.preview,
    ...copy.lines,
    copy.action,
    ...copy.after,
    copy.linkHelp,
  ]
}

describe("account email copy", () => {
  it.each(KINDS)("%s fills every placeholder, with no em dash", (kind) => {
    for (const line of linesOf(kind)) {
      expect(line).not.toMatch(/[{}]/)
      expect(line).not.toContain("—")
    }
  })

  // Long sentences translate badly (i18n-foundations.mdc).
  it.each(KINDS)("%s keeps every sentence to 12 words or fewer", (kind) => {
    const sentences = linesOf(kind).flatMap((line) =>
      line.split(/(?<=[.!?:])\s+/)
    )
    for (const sentence of sentences) {
      expect(sentence.split(/\s+/).length, sentence).toBeLessThanOrEqual(12)
    }
  })

  it("falls back to English for a locale with no copy of its own", () => {
    expect(emailCopy("welcome", "es-419")).toEqual(emailCopy("welcome", "en"))
    expect(emailCopy("welcome", null)).toEqual(emailCopy("welcome", "en"))
  })
})

describe("renderEmail", () => {
  const url =
    "https://lingoblack.com/api/auth/verify-email?token=a.b&callbackURL=%2F"

  it("writes the link into the text and, escaped, into the HTML", () => {
    const email = renderEmail(emailCopy("verify", "en"), url)

    expect(email.subject).toBe("Confirm your email for LingoBlack")
    expect(email.text).toContain(`Confirm my email: ${url}`)
    expect(email.html).toContain(`href="${url.replace("&", "&amp;")}"`)
    expect(email.html).not.toContain("token=a.b&callbackURL")
  })

  it("escapes markup in a link, so a link can never break out of its attribute", () => {
    const email = renderEmail(
      emailCopy("reset", "en"),
      'https://x.test/"><script>'
    )

    expect(email.html).not.toContain("<script>")
    expect(email.html).toContain("&quot;&gt;&lt;script&gt;")
  })
})
