# Beta Release Internal Audit

Module 4 (`359 MS 4`), issue [#113](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/113). Audited on 21 November 2026 on branch `113-dx-beta_release_audit`, after the course catalog (#174) and the legal pages (#170) merged into `dev`.

**Result: ready for the staging verification in [#114](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/114)**, with the open items at the end. Two problems were found and fixed in this audit. Everything else passed as built.

## How it was checked

Each claim below is backed by a test that runs in CI, or by a run against the real local stack, or both.

| Method | What it covers |
| --- | --- |
| **Real local stack.** `bun run dev` (Vite, the API Worker in `workerd`, local D1), driven by a Playwright script with a new account | Sign-up, the catalog, adding a course, a full learn session with mnemonics and a missed word, saved reviews, history, the dashboard after studying, sign-out |
| **`apps/web` e2e** against the API stand-in (`e2e/api.ts`), at 1280 px and 375 px | Every page and `?preview=` state: axe (WCAG 2.2 AA), design floors, keyboard, routing |
| **`apps/api` tests** against a real D1 in Miniflare | Every route: contracts, sessions, rate limits, drafts, FSRS fields |
| **`packages/core` tests** | Evaluator, Rating Mapper, FSRS-7 scheduling, the session reducer |
| **Production build** with `dev-only-guard.ts` | What ships to learners |

## 1. Production build

| Check | Result |
| --- | --- |
| `TanStackRouterDevtools` is not in the production bundle | ✅ Pass. Loaded only when `import.meta.env.DEV` is true (`apps/web/src/routes/__root.tsx`). |
| The Previews menu and `?preview=` fixtures are not in the production bundle | ❌ → ✅ **Fixed.** The study fixtures `casa` and `gato` and the four catalog fixture courses shipped in the `index` chunk. A top-level `{ ...casa }` spread or `course(...)` call survives tree-shaking even when nothing reads it. They are now built inside functions. |
| It stays that way | ✅ New. `apps/web/dev-only-guard.ts` fails `vite build` if the router devtools, or any string from a preview, switcher or fixture module, is in the final bundle. Proven by undoing the fix: the build failed and named each leaked string. |

## 2. Keyboard and focus

All pages from the issue, signed out and signed in, walked with Tab alone. New spec: `apps/web/e2e/keyboard-walk.spec.ts`.

| Check | Result |
| --- | --- |
| Every Tab stop has an accessible name | ✅ Pass on `/`, `/courses`, a course overview, `/signin`, `/signup`, `/privacy`, `/terms` (signed out) and `/dashboard`, `/courses`, a course overview, `/settings`, `/study/$courseId` (signed in) |
| Every Tab stop shows the 2 px focus outline | ✅ Pass. Proven to fail with the global `:focus-visible` outline removed. |
| No stop is hidden under the sticky header or the outcome dock (WCAG 2.4.11) | ✅ Pass |
| No focus trap: Tab leaves every page | ✅ Pass |
| Study card: answer field, Reveal answer, pronunciation, mnemonic arrows | ✅ Named and outlined. Order and behaviour: `study-reveal.spec.ts` |
| Outcome dock (#51): named choices, Enter and 1 to 4, focus moves to the next word | ✅ `study-dock.spec.ts` |
| Not color alone | ✅ Each choice is a sentence ("Yes, I knew it") with when the word comes back. The default choice is solid; the others are outlined. Verdicts are words ("So close! Just a typo."). |
| Focus outline contrast | ✅ `--ring` is blue 700 in light and blue 300 in dark. Screenshots in both themes show it clearly, including white on the navy hero. |

**Left as is:** Chrome names the outcome choices "No, I didn't , Back later this session", with a space before the comma, because it adds a space around each flex item. An `aria-label` with the exact text fixes the name but fails axe's `label-content-name-mismatch` rule, so the markup stays. Screen readers don't voice the space.

## 3. Who can open what

| Check | Result |
| --- | --- |
| Signed out, the public pages open: `_marketing` (9 pages), `/courses`, `/courses/$courseId`, `/signin`, `/signup` | ✅ New test per page in `auth.spec.ts`. Also seen on the real stack. |
| Signed out, every other page sends the visitor to `/signin`, and back after signing in | ✅ `/dashboard`, `/settings` (new) and `/study/$courseId` in `auth.spec.ts`. On the real stack: `/dashboard` went to `/signin?redirect=%2Fdashboard`. |
| Without a session, only `/api/health`, `/api/auth/*` and `/api/catalog` answer | ✅ New test in `apps/api/src/lib/viewer.test.ts` walks every route the API registers and expects `UNAUTHORIZED` from each of the other six. A route added without `requireViewer` now fails CI. Proven by removing the guard from `/api/history`. |
| After sign-out, the app is locked again | ✅ Real stack: `/settings` went to `/signin`, and `GET /api/courses` answered 401. |

## 4. API routes

On the real stack, with a new account:

| Route | Signed out | Signed in |
| --- | --- | --- |
| `GET /api/health` | 200 | 200 |
| `GET /api/catalog`, `GET /api/catalog/:courseId` | 200, nothing added | 200, says which courses were added |
| `PUT` / `DELETE /api/courses/:courseId/enrollment` | 401 | Added the course; it showed on the dashboard |
| `GET /api/courses` | 401 | `[]` for the new learner, then the added course with 5 new words |
| `GET /api/courses/:courseId/study` | 401 | A learn session of 5 words; afterwards a review session of 0 (nothing due yet) |
| `POST /api/reviews` | 401 | Saved all 6 answers (5 words, one missed and asked again) |
| `GET /api/history` | 401 | 5 words studied today, 1 day of study, 5 new words this month |
| `/api/auth/*` | Sign-up, the session and sign-out all worked | |

Input and output shapes, error codes, rate limits and draft handling are covered by `apps/api` tests on every route. The route tests parse each answer with its `@workspace/schemas` contract, and `contracts.test.ts` checks those contracts against `@workspace/core`.

## 5. Study loop: FSRS and mnemonics

On the real stack, in one learn session of Spanish Core 1000:

- A wrong answer offered only **Continue**, and that word came back later in the same session (6 steps for 5 words).
- The summary said "You finished all 5 words", "80% remembered the first time" (4 of 5), and "Your next review is in 10 minutes", FSRS's first short step for a new word.
- The three words with seeded mnemonics showed a community mnemonic after the reveal, with its picture, or the term where there is none. The two without (on purpose, in `apps/api/seed/prototype.sql`) showed the answer alone.
- Each choice said when the word comes back ("Back in 6 days" for "Yes, I knew it" on a new word).
- `GET /api/courses` then counted 5 words learning and 0 unseen, and the dashboard showed "All done for today" with today's mark filled.

Scheduling itself (FSRS-7 through `ts-fsrs`, the rating mapper, response time that only nudges) is covered by `packages/core` tests.

## 6. Pages against the Style Tile

The [Style Tile](./designs/style-tile/StyleTile.md) was the starting direction. The dashboard redesign (#151, [`designs/REDESIGN.md`](./designs/REDESIGN.md)) changed some of it on purpose: "The current brand colors were a direction, not a commitment."

| Style Tile | Today | Verdict |
| --- | --- | --- |
| Inter for everything | Inter Variable on every page | ✅ Matches |
| Primary blue `#2563EB` | `#1447e6` (blue 700), a step darker: 6.83:1 under white text | ✅ Same hue, more contrast |
| Charcoal `#1E293B` text, surface gray `#F1F5F9`, white cards, border gray | Same roles as tokens (`foreground`, `background`, `card`, `border`) | ✅ Matches |
| Solid blue primary button, outlined secondary | Marketing, `/signin`, `/signup`, the catalog | ✅ Matches |
| One primary action in blue | Learner screens use one **amber** button on a navy hero (dashboard, study summary, outcome dock) | ↔ Intended change (#151): amber means "do this next" |
| Uppercase labels with letter spacing | Sentence case everywhere | ↔ Intended change: `ui-design.mdc` bans `uppercase`, for readability and other languages |
| Blue progress bar on a gray track | Study header and dashboard hero | ✅ Matches |
| Rounded chips | Language badges and filters | ✅ Matches |
| Lucide-style line icons | `lucide-react` | ✅ Matches |
| "Mnemno" and a brain logo, "decks" | "Memli" and a book logo, "courses" | ↔ Renamed since the tile |
| No dark theme | A navy dark theme on every page | ↔ Added (#151) |

All core views connect: home → catalog → overview → sign-up → dashboard → study → summary → dashboard. The sidebar reaches the dashboard and the catalog, and its account menu reaches Learning Settings and Sign out.

## 7. Quality gates

Every step of the `validate` job (`.github/workflows/verify.yml`), run locally in the same order from `dev/lingoblack` on 21 November 2026, after the changes above.

| Gate | Result |
| --- | --- |
| `bun run format:check` | ✅ Pass |
| Worker types match `wrangler.jsonc` (`bun run cf-typegen`, no diff) | ✅ Pass |
| `bun run typecheck`, and `bunx tsc --noEmit` for the gate Worker | ✅ Pass |
| `bun run lint` | ✅ Pass |
| `bun run test` | ✅ 1,034 tests: `apps/api` 424, `packages/core` 136, `packages/schemas` 168, `packages/ui` 306 |
| Migrations match the schema (`bun run db:generate`, no diff) | ✅ Pass |
| `bun run knip` | ✅ Pass |
| `bun run build`, with the dev-only guard | ✅ Pass |
| `bun run test:a11y` (every e2e spec, desktop and 375 px) | ✅ 922 passed, 230 skipped (desktop-only or phone-only tests in the other project) |
| `wrangler deploy --dry-run --env staging`: the gate Worker | ✅ Pass |
| `wrangler deploy --dry-run --env staging`: the API Worker | ✅ Pass |

## Open items

Not fixed here: each needs its own decision or issue.

| Item | Why it matters | Where |
| --- | --- | --- |
| Invite-only sign-up | The plan for the Free Workers tier until #175 (`docs/security.md`, #176). Needed before #114 opens sign-up on production. | [#191](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/191) |
| Register a DMCA designated agent | The Terms describe DMCA notices, but the safe harbor needs a registered agent before sign-up opens. | `dev/lingoblack/docs/security.md` |
| Security headers and a CSP | Raised on #113. Moved to Going Beyond on 20 November 2026. Built on 2 December 2026: the gate Worker sends a strict `Content-Security-Policy` (theme script by hash), `frame-ancestors 'none'` and `X-Frame-Options`, `nosniff`, `Referrer-Policy` and HSTS on every answer, production's pages and files included. The audit doesn't need repeating: CI checks the headers (`dev/lingoblack/src/index.test.ts`, `security-headers.test.ts`). Left: one pass on staging, since the e2e suite runs on the Vite dev server and never sees the policy. Signed out, `/`, `/courses` and a course overview; then sign-up and one study session with a mnemonic picture, with no CSP errors in the console. | [#168](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/168) |
| Pin GitHub Actions to commit SHAs | Raised on #113. The production deploy holds the Cloudflare token. Built on 9 December 2026: every `uses:` names a full commit SHA with its release in a comment, the same commits the tags pointed at, so CI runs unchanged code. A `verify.yml` step fails any action used by tag or branch, and Dependabot opens weekly update PRs into `dev` (`.github/dependabot.yml`). The audit doesn't need repeating. Done on 9 December 2026: `validate` passed with the pinned actions (#276), staging and production deployed with them (#277, #279, #280), and Dependabot opened its first update PRs into `dev` as soon as the config reached `main` (#281, #282). | [#171](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/171) |
| `/settings` is a placeholder | One sentence and no controls. The Theme menu and Sign out live in the sidebar, so nothing is missing for the beta. | `apps/web/src/routes/_app/settings.tsx` |
| Marketing copy is in Title Case | The app uses sentence case. Marketing copy is frozen until its design pass. One exception, fixed after this audit: the home page's main button said "Claim Your Username" and opened `/signin`. It now says "Browse courses" and opens `/courses`. | `apps/web/src/routes/_marketing/` |
| Sign-up asked for a "Name" with `autoComplete="name"` | Fixed after this audit. The name is shown next to shared mnemonics, so the field is now "Display name" with `autoComplete="nickname"`, and browsers stop offering a full legal name. | `apps/web/src/routes/_auth/signup.tsx` |
| `/signin` and `/signup` have no Theme menu | They use the saved theme, or the device's. Every other page has the menu. | `apps/web/src/routes/_auth/` |
