/**
 * The security headers every LingoBlack answer carries (#168). One place, so a
 * new route or a second frontend gets them by passing through the gate.
 */

/**
 * The inline script in `apps/web/index.html` that sets the theme before the
 * first paint. Allowed by its hash, never by 'unsafe-inline'. Edit the script
 * and this must change too: `security-headers.test.ts` hashes the file and
 * fails until it does.
 */
export const THEME_SCRIPT_HASH =
  "sha256-PkSVr/HSGWmJi4/XYk9mw5oiBQmDLxzxfa/I4UU7feI="

/**
 * Hosts mnemonic pictures may come from besides LingoBlack itself. None today:
 * `mnemonicImageSrcSchema` only allows `/mnemonics/` on our own origin. When
 * learner uploads get their own host (#187), it goes here and in that schema,
 * together (docs/security.md, "Community content").
 */
const MNEMONIC_IMAGE_HOSTS: readonly string[] = []

const DIRECTIVES: Record<string, readonly string[]> = {
  // Anything not named below: our own origin only.
  "default-src": ["'self'"],
  "script-src": ["'self'", `'${THEME_SCRIPT_HASH}'`],
  // No inline <style>. The style prop React sets is not covered, so it still works.
  "style-src": ["'self'"],
  "img-src": ["'self'", ...MNEMONIC_IMAGE_HOSTS],
  "font-src": ["'self'"],
  // The API and cookieless PostHog (/api/pulse, #211) are both same-origin.
  "connect-src": ["'self'"],
  "object-src": ["'none'"],
  "base-uri": ["'none'"],
  "form-action": ["'self'"],
}

export const CONTENT_SECURITY_POLICY = Object.entries(DIRECTIVES)
  .map(([name, sources]) => [name, ...sources].join(" "))
  .join("; ")

/** A copy of `response` with the security headers set. */
export function withSecurityHeaders(response: Response): Response {
  const secured = new Response(response.body, response)
  secured.headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY)
  return secured
}
