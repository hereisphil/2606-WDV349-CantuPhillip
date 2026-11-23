# Postmortem: The Memli Beta

* **Phillip Cantu**
* **Project & Portfolio V, Module 4 (`359 MS 4`)**
* **Written:** 23 November 2026, the day after the beta reached production

This is my look back at the month: what shipped, what held up, what was tight, what I cut on purpose, and what comes after Full Sail. It's issue [#115](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/115). The week-by-week record is the [Changelog](./changelog.md).

---

## Try It

| | |
| --- | --- |
| **Production (the beta)** | [memli.thereisphil.workers.dev](https://memli.thereisphil.workers.dev/) |
| **Staging** | [memli-staging.thereisphil.workers.dev](https://memli-staging.thereisphil.workers.dev/), behind a password |
| **Repository** | [github.com/hereisphil/2606-WDV349-CantuPhillip](https://github.com/hereisphil/2606-WDV349-CantuPhillip) |
| **Project board** | [Capstone](https://github.com/users/hereisphil/projects/1/views/1) |

Anyone can open **Courses** and look through Spanish Starter and French Starter without an account. To study, tap **Start learning** on a course and create an account. The beta is invite-only, so sign-up needs an invite code from me (why is under "What was tight"). Then:

1. You see a word, type what it means, and press Enter.
2. Memli checks your answer, and tells a typo or a missing accent apart from a real miss.
3. If you missed it, a community mnemonic shows up under the answer, and the word comes back later in the same session.
4. You say how it went in plain words ("Yes, I knew it"). Each choice says when the word comes back.
5. FSRS schedules every word on the server, and your progress is still there after a refresh, on the dashboard.

---

## What Shipped This Month

The Change Order on 28 October said: build the learning loop first, and push real sign-in and image uploads later. That held.

| Week | Milestone | Shipped |
| --- | --- | --- |
| 1 | `359 MS 1` | Design primitives (`Section`, `Heading`, `Text`), the prototype sign-in bypass, the app shell, dashboard metrics |
| 2 | `359 MS 2` | The prioritized dashboard and the FSRS plan. The session layout and study card slipped to Week 3. |
| 3 | `359 MS 3` | The study loop (session, card, mnemonic frame, outcome dock), FSRS-7 in `@workspace/core`, the Hono API on D1, saved reviews, the dashboard redesign, the API on staging |
| 4 | `359 MS 4` | Real sign-in (invite-only), the public course catalog with two launch courses, Terms, Privacy and a Code of Conduct, the Beta Release audit, staging verification, and the first production release since October |

---

## What Held Up

**The monorepo.** Turborepo and Bun with `apps/web`, `apps/api`, and shared `packages/`. When sign-in landed in Week 4, the API, the web app, and the tests all changed in one pull request, with one `validate` check over all of it. I never had to keep two repos in sync.

**Shared schemas.** `@workspace/schemas` holds the Zod contract for every request and answer. The web app parses what the API sends, and the API's tests parse their own answers with the same contracts. When a shape changed, TypeScript told me everywhere it mattered before I ran anything.

**A tested SRS.** `@workspace/core` holds the answer checker, the Rating Mapper, FSRS-7 through `ts-fsrs`, and the session reducer. It's plain TypeScript with no browser and no server, so it has its own tests, and the API runs the same code the tests check. The browser only reports what happened. The server decides when a word comes back, so the client can't fake a schedule.

**The pipeline.** Feature branch → `dev` → `stage` → `main`, with `validate` on every PR and again before every deploy, protected `stage` and `main`, and deploys on merge. The real version is in [R10](./research/R10-Notes.md#the-real-world-part-how-memli-actually-ships). Shipping sign-in to production on a Sunday night was boring, which is the point.

**Lint rules for the design.** Text under 14 px, buttons under 44 px, raw colors, left and right classes, and long comments all fail lint. I wrote them after real screens broke those rules, and they've stopped each mistake from coming back.

**Writing things down.** The audit, the staging verification, `docs/security.md` and the roadmap meant that when something went wrong at 11 p.m., the reason for the current setup was already written next to it.

---

## What Was Tight

**Workers Free and password hashing.** Hashing a password takes about 120 ms of CPU on staging. Workers Free lists 10 ms. Nothing failed when I measured it (#176), but I wasn't going to open sign-up to the internet on a number that's 12 times over the listed limit. So the beta is invite-only (#191) until Workers Paid and email verification (#175). That's a decision I'm fine with, but it wasn't the plan.

**CI time.** The browser suite grew to 881 tests and `validate` started hitting its 15 minute cap and getting cancelled. Four Playwright workers fixed it (#190), but every staging deploy still takes 10 to 14 minutes, mostly axe.

**The board closing issues early.** The board-sync workflow closed #187 and three other issues on a `stage` merge, just because a PR mentioned them. It now only closes an issue when every box is checked (#199). Automation that closes things needs the same care as code that deletes things.

**The release merge.** `stage` → `main` conflicted in four files because October's release went into `main` as a squash commit. The fix was a merge of `main` into `stage` (#203). Merge commits between long-lived branches from now on.

**Week 2 slipped.** The session layout and study card moved to Week 3, so Week 3 carried the whole study loop. It shipped, but it was the busiest week of the month.

**A milestone branch.** Sign-in and the catalog were built on a `milestone-4` branch and merged into `dev` together (#181). It kept `dev` deployable while two big features overlapped, but it was one more branch to keep in my head. I'd only do it again for work that can't ship half done.

---

## What I Cut on Purpose

Each of these has an issue in the **Going Beyond** milestone, so nothing is lost.

| Cut | Why | Issue |
| --- | --- | --- |
| Google sign-in and passkeys | Email and password was enough to prove the loop. OAuth adds a provider, secrets, and more to test. | [#107](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/107) |
| Learners writing their own mnemonics, with picture uploads | Needs storage, moderation, and the DMCA agent. Seeded mnemonics prove whether they help first. | [#187](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/187) |
| Email verification and password reset | Needs an email service and a domain. Invite-only covers the beta. | [#175](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/175) |
| Security headers and a CSP | Raised in the audit. Worth doing carefully, not the week of a release. | [#168](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/168) |
| Pinning GitHub Actions to commit SHAs | Small, but it touches every workflow. | [#171](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/171) |
| Power-user grading (Again / Hard / Good / Easy) | The plain-language choices cover the beta. The four Anki buttons wait for learners who ask for them. | [#133](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/133) |
| A real `/settings` page | Theme and sign-out live in the sidebar, so nothing is missing for the beta. | |

**Before sign-up opens to everyone:** register a DMCA designated agent and name it in the Terms (the last box on [#170](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/170)).

---

## What I'd Do Differently

* **Pick merge methods before the first release.** Squash into `dev`, merge commits between `dev`, `stage` and `main`. Written down, not learned from a conflict.
* **Measure the platform limits in Week 1.** The password-hash CPU number changed the beta's sign-up plan. I'd have liked to know that before Week 4.
* **Budget CI time like a feature.** Every test I added was worth it, but the 15 minute cap came up on me. A test plan should include how long it takes to run.

---

## What's Next

None of these are started. They're the order I'd go in after Full Sail, from [`dev/memli/docs/roadmap.md`](../dev/memli/docs/roadmap.md).

1. **Finish the beta.** Workers Paid with email verification and password reset (#175), then open sign-up. Security headers and a CSP (#168), SHA-pinned Actions (#171), and the DMCA agent (#170).
2. **Phase 2: Latin American Spanish (`es-419`).** The UI's strings are already whole sentences formatted through `Intl`, and a lint rule blocks hard-coded UI text, so this is splitting messages by locale, not a rewrite. The learner's UI language and the language they're learning stay separate settings.
3. **Phase 3: which pages are server-rendered.** Research first ([#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178)): my position is that every public page (home, legal, the catalog and each course overview) should be server-rendered or static, so a shared course link opens as real HTML. Everything from sign-in on stays the React app.
4. **Phase 4: an Expo app.** A React Native app that shares `packages/core` and `packages/schemas` and talks to the same Hono API. The web components in `packages/ui` stay web-only. The grading and scheduling a learner gets on their phone is the same code that's tested today.
5. **Community mnemonics (#187).** Learners writing and sharing their own, with picture uploads. That's the original idea behind Memli, and the reason the schemas already store stories as typed parts and limit where pictures can come from.
