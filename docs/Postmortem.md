# Postmortem: The Memli Beta

* **Phillip Cantu**
* **Project & Portfolio V, Module 4 (`359 MS 4`)**
* **Written:** 23 November 2026, the day after the beta went live

This is my honest look back at the month: what I got done, what fought back, what I'd tell the next person, and where Memli goes from here. I set it up around the four RISE levels (Reflect, Inquire, Suggest, Elevate), one per postmortem question. It's issue [#115](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/115), and the week-by-week play-by-play lives in the [Changelog](./changelog.md).

**Want to poke at it?**

* **The beta (production):** [memli.thereisphil.workers.dev](https://memli.thereisphil.workers.dev/)
* **Staging (password protected):** [memli-staging.thereisphil.workers.dev](https://memli-staging.thereisphil.workers.dev/)
* **Repo:** [github.com/hereisphil/2606-WDV349-CantuPhillip](https://github.com/hereisphil/2606-WDV349-CantuPhillip)
* **Project board:** [Capstone](https://github.com/users/hereisphil/projects/1/views/1)

Anyone can open **Courses** and browse Spanish Starter and French Starter without an account. To actually study, you'll need an invite code from me (the reason is a fun story, see below). Once you're in, you see a word, type what it means, and Memli checks it. It can tell a typo or a missing accent from a real miss. If you miss one, a mnemonic pops up and the word comes back later in the same session. Then you say how it went in plain words ("Yes, I knew it"), and FSRS schedules the word on the server. Refresh the page and your progress is still there.

---

## 1. Accomplishments and Challenges (Reflect)

### What I got done

At the start of the month, the Change Order (28 October) said to build the learning loop first and push real sign-in and image uploads later. I stuck to that, and I'm really glad I did.

* **Week 1 (`359 MS 1`):** design building blocks (`Section`, `Heading`, `Text`), a temporary sign-in bypass so I could build without real auth, the app shell, and the dashboard numbers.
* **Week 2 (`359 MS 2`):** the dashboard and the FSRS plan. The study screen and card were supposed to land here too, but they slipped to Week 3.
* **Week 3 (`359 MS 3`):** the whole study loop (session, card, mnemonic, the answer buttons), FSRS-7 in `@workspace/core`, the Hono API on D1, saved reviews, a dashboard redesign, and the API running on staging.
* **Week 4 (`359 MS 4`):** real sign-in (invite only), a public course catalog with two courses, Terms, Privacy and a Code of Conduct, the Beta Release audit, the staging check, and the first production release since October.

The thing I'm proudest of is that the learning loop is real. The server, not the browser, decides when a word comes back, so nobody can fake their schedule, and the same tested code runs in the API.

### What slowed me down (and how I got past it)

**The password hashing surprise.** Hashing a password takes about 120 ms of CPU on staging. Cloudflare Workers Free lists 10 ms. Nothing actually broke when I measured it (#176), but I wasn't going to open sign-up to the whole internet on a number that's 12 times over the limit. **How I moved forward:** I made the beta invite-only (#191) until I move to Workers Paid and add email verification (#175). I'm fine with that call, but I'll be honest, it wasn't the plan, and I found out way too late (Week 4).

**CI got slow.** The browser test suite grew to 881 tests, and `validate` started hitting its 15-minute limit and getting cancelled. **How I moved forward:** I ran Playwright with four workers (#190). It passes now, but a staging deploy still takes 10 to 14 minutes, mostly from the accessibility (axe) checks.

**My own automation closed issues it shouldn't have.** The board-sync workflow closed #187 and three other issues on a `stage` merge just because a PR mentioned them. **How I moved forward:** now it only closes an issue when every checkbox is checked (#199). Lesson learned: code that closes things needs the same care as code that deletes things.

**The release merge fought back.** Merging `stage` into `main` hit conflicts in four files, because October's release went into `main` as a squash commit. **How I moved forward:** I merged `main` back into `stage` (#203) and fixed it there. From now on it's merge commits between the long-lived branches.

**Week 2 slipped.** The study screen moved to Week 3, so Week 3 ended up carrying the whole study loop. It shipped, but that was easily my busiest week.

**One extra branch to juggle.** I built sign-in and the catalog on a `milestone-4` branch and merged them into `dev` together (#181). It kept `dev` deployable while two big features overlapped, but it was one more thing to keep in my head. I'd only do that again for work that can't ship half done.

---

## 2. Month in Review (Inquire)

### What went well

* **One repo for everything.** Turborepo and Bun, with `apps/web`, `apps/api`, and shared `packages/`. When sign-in landed, the API, the web app, and the tests all changed in one PR with one check. I never had to keep two repos in sync, and I'd pick this setup again in a heartbeat.
* **Shared schemas.** `@workspace/schemas` has the Zod shape for every request and response. If I changed a shape, TypeScript yelled at me everywhere it mattered before I even ran anything.
* **The SRS has its own tests.** The answer checker, the rating logic, FSRS-7 (through `ts-fsrs`), and the session logic are all plain TypeScript with no browser and no server, so they're easy to test, and the API runs that exact code.
* **The pipeline.** Feature branch → `dev` → `stage` → `main`, with checks on every PR and again before every deploy. I shipped sign-in to production on a Sunday night and it was boring. Boring is the goal!
* **Lint rules for the design.** Tiny text, small buttons, raw colors, and super long comments all fail lint now. I only wrote each rule after I broke it on a real screen, and they've stopped me from doing it again.
* **Writing stuff down.** The audit, the staging check, `docs/security.md`, and the roadmap meant that when something broke at 11 p.m., the reason things were set up that way was already written next to it.

### Questions I'm still asking myself

* What would the month have looked like if I'd measured the Workers CPU limit in Week 1 instead of Week 4? Would sign-up have been open on day one?
* How much of the Week 3 crunch came straight from the Week 2 slip, and could I have caught it earlier by shipping a smaller study card first?
* Is a deploy that takes 10 to 14 minutes actually a problem, or just an annoyance? At what point does slow CI make me test less?
* Are seeded mnemonics really helping people remember words, or do they just look nice? I don't have the data yet, and that's the question that matters most for Memli.

### What I'd do differently

* **Pick merge methods before the first release.** Squash into `dev`, merge commits between `dev`, `stage`, and `main`. Written down on day one, not learned from a conflict.
* **Test the platform limits in Week 1.** That one CPU number changed my whole sign-up plan. Knowing it a month earlier would have made Week 4 a lot calmer.
* **Plan CI time like a feature.** Every test I added was worth it, but the 15-minute limit snuck up on me. A test plan should include how long it'll take to run.

### Advice for future students

1. **Build the main thing first.** For me that was the learning loop. Fake the sign-in, fake the data, whatever it takes, but get the core idea working early. Everything else is easier once that's real.
2. **Check your hosting limits right away.** Free tiers have real limits (CPU time, storage, requests). Spend an hour in Week 1 measuring the scariest thing your app does.
3. **Automate the boring stuff, then double-check the automation.** Workflows that move cards or close issues save a ton of time, until they do something wrong quietly. Test them like real code.
4. **Write down why, not just what.** Future you, at 11 p.m., will thank you.
5. **Cut on purpose and say so.** Make an issue for every feature you cut. It turns "I didn't finish" into "I chose to wait," and nothing gets lost.
6. **Expect one week to slip.** Mine did. Leave some slack, so a slip doesn't snowball into the next milestone.

---

## 3. Research and Analysis (Suggest)

### What I researched this month

* **R7, Project Clarification and Kick Off:** went back through the proposal and made the Change Order call to focus on the learning loop and push sign-in and uploads later.
* **R8, Metrics and the Business Case:** what to actually track (are people coming back, are they remembering words), where A/B tests could help (mnemonic or no mnemonic), and how to do QA with real use cases. It also covered how to pitch Memli honestly in 30 seconds.
* **R9, Innovation, Compliance and Security:** what's actually new about Memli, privacy and the legal pages, the OWASP Top 10, and the supply-chain habits I already use with Bun (waiting 3 days before installing new package versions, a strict lockfile in CI, weekly dependency PRs, no random install scripts, no secrets in the repo).
* **R10, Beta Release, Staging and Clean Code:** making sure the beta really works, the four UI states (loading, empty, error, success), comments and code style, linting, a README, and how Memli actually ships, with branch protection and deploys on merge.

### Resources I'd recommend to the class

* **[GitHub Docs: About merge methods](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github)** and **[About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)**. Read these before your first release. They'd have saved me the whole #203 merge mess.
* **[OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)** (and the **[OWASP Top 10](https://owasp.org/Top10/)**). Short, practical pages on things like password storage and sessions. Way easier to read than a security textbook, and it's what made me take the password hashing cost seriously.
* **[GitHub Docs: Security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)**. If you use Actions at all (and you should), this one explains secrets, permissions, and why to pin actions to a commit.
* **[Bun: Minimum release age](https://bun.com/docs/pm/cli/install#minimum-release-age)**. One line of config protects you from brand-new bad package versions. Super easy win.
* **[The Pareto Principle / 80-20 Rule (Asana)](https://asana.com/resources/pareto-principle-80-20-rule)**. Sounds like a business-class thing, but it's basically how I decided what to cut this month.
* **[Clean Code, Chapter 1 (O'Reilly)](https://learning.oreilly.com/library/view/clean-code-a/9780136083238/chapter01.xhtml#ch1lev1sec1)**. Free through the Full Sail O'Reilly login, short, and it changes how you name things.
* **[`ts-fsrs`](https://github.com/open-spaced-repetition/ts-fsrs)**. Only if your app does spaced repetition, but it's a great example of a library with clear docs and tests you can learn from.

One suggestion for the class itself: a quick Week 1 activity where everyone lists the limits of their hosting platform and measures their riskiest operation. It would have saved me a pivot, and I bet I'm not the only one.

---

## 4. Change Order and Next Steps (Elevate)

### Looking back at the Change Order

The October Change Order (learning loop first, sign-in and uploads later) was the right call. It's the reason there's a working beta at all. If I'd tried to build community mnemonics with picture uploads this month, I'd have a half-done upload feature and no study loop.

### The change order I'd suggest now

**Officially make the beta invite-only, and open sign-up only once Workers Paid and email verification (#175) are live.** I already did this in practice (#191), but it deserves to be written down as a real scope change, with a clear rule for when sign-up opens, instead of looking like something I just didn't get to.

Two smaller changes I'd add to that:

* **Add a "platform limits" check to the start of each new phase.** Before the Expo app or picture uploads, measure the expensive thing first (CPU, storage, bandwidth) so it can't surprise me in the last week again.
* **Make "what got cut" its own deliverable.** Everything I cut already has an issue in the **Going Beyond** milestone, so nothing is lost:
  * Google sign-in and passkeys ([#107](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/107)): email and password was enough to prove the loop.
  * Learners writing their own mnemonics with picture uploads ([#187](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/187)): needs storage, moderation, and a DMCA agent. Seeded mnemonics have to prove they help first.
  * Email verification and password reset ([#175](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/175)): needs an email service and a domain.
  * Security headers and a CSP ([#168](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/168)): worth doing carefully, not during release week.
  * Pinning GitHub Actions to commit SHAs ([#171](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/171)): small, but it touches every workflow.
  * Power-user grading, Again / Hard / Good / Easy ([#133](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/133)): the plain-language buttons are fine for the beta.
  * A real `/settings` page: theme and sign-out already live in the sidebar.

### How I'll keep moving forward

None of this is started yet. It's the order I'd go in after Full Sail, from [`dev/lingoblack/docs/roadmap.md`](../dev/lingoblack/docs/roadmap.md).

1. **Finish the beta.** Workers Paid with email verification and password reset (#175), then open sign-up. Also security headers and a CSP (#168), pinned Actions (#171), and registering a DMCA agent and naming it in the Terms (the last box on [#170](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/170)).
2. **Latin American Spanish UI (`es-419`).** All the UI text is already whole sentences formatted through `Intl`, and a lint rule blocks hard-coded text, so this is splitting messages by language, not a rewrite. The language of the UI and the language you're learning stay separate settings.
3. **Decide which pages are server-rendered.** Research first ([#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178)). My guess is every public page (home, legal, the catalog, each course page) should be server-rendered or static, so a shared course link opens as real HTML. Everything after sign-in stays the React app.
4. **An Expo app.** A React Native app that shares `packages/core` and `packages/schemas` and talks to the same API. The grading and scheduling on your phone would be the exact same tested code as the web.
5. **Community mnemonics (#187).** Learners writing and sharing their own, with pictures. That's the original idea behind Memli, and it's why the schemas already store stories in typed parts and limit where pictures can come from.

Honestly, this month taught me more about shipping than about coding. Thanks for pushing me to actually get it in front of people!
