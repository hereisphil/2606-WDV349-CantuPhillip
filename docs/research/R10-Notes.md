# Project & Portfolio

* **Research Notes**
* **Phillip Cantu**
* **Assignment Due Date:  Nov 23, 2026**

## Main Topic - Beta Release, Staging & Clean Code

Last week in `R9-Notes.md`, I said "compliance and security" stopped being a someday problem the second Memli started saving real data. This week the someday problem was _shipping_. Memli now has real sign-in (Better Auth, invite-only for the beta), a public course catalog with a Spanish and a French starter course, Terms, a Privacy Policy, and a Code of Conduct. And on the night of Nov 22, I merged `stage` into `main` for the first time since October. That's the beta.

So this week's research didn't feel like homework for once. The 4.2 reading basically describes the week I just had: make sure it works, then fine-tune it. The 4.4 steps (clean-up branch, PR to staging, merge to main) are things my repo already does on every change, so I'm going to write about how that actually went, including the part where it didn't merge cleanly.

Same rule as always: honest. Some of this I'm proud of. Some of it is still open, and it's listed at the bottom.

---

### Goal 1: Make Sure It Works (Sunny & Rainy Paths)

The reading talks about writing use cases and testing both the "happy" path and the "sad" path. Back in R8 I wrote Use Case 1 (the SRS review loop) as a QA issue before any of it existed. This week I got to actually run it, twice, in two different ways.

**1. The Beta Release Audit (#113).** I wrote it up in [`docs/BetaReleaseAudit.md`](../BetaReleaseAudit.md). I ran the real local stack (Vite, the API Worker in `workerd`, and a local D1 database), made a brand-new account, and walked the whole thing: sign up, browse courses, add one, study, miss a word on purpose, see it come back later in the same session, and check the dashboard afterwards. Two things were actually broken and got fixed:

* The `?preview=` fixtures I use to design screens (fake words like `casa` and `gato`) were sneaking into the production bundle. Tree-shaking keeps a top-level `{ ...casa }` spread even when nothing reads it. They're built inside functions now, and a new `dev-only-guard.ts` fails `vite build` if any preview string ever shows up in the bundle again. I proved it works by undoing the fix and watching the build fail.
* A keyboard walk test (`keyboard-walk.spec.ts`) now Tabs through every page signed in and signed out, and checks that every stop has a name, shows the focus outline, and isn't hidden under the sticky header.

**2. Staging Verification (#114).** Written up in [`docs/StagingVerification.md`](../StagingVerification.md). Same use cases, but on the real deployed staging site in Chrome, behind the password gate. Signed in: answer "hola", refresh, and "hola" doesn't come back. Signed out: open a course, tap **Start learning**, make an account, and land right back in that course. I found one tiny bug there: the dashboard said "1 of 50 **word** today." The plural was following the words studied instead of the goal. Small, but exactly the kind of thing a beta is for.

The rainy paths are where I think Memli is actually in good shape, because most of them are tests now, not things I click through by hand:

| Rainy path | What happens | What proves it |
| --- | --- | --- |
| Signed out, open `/dashboard` | Sent to `/signin`, then back after signing in | `auth.spec.ts` |
| Call the API with no session | `401 UNAUTHORIZED` on every private route | `viewer.test.ts` walks every route the API registers. A new route without the guard fails CI. |
| Spam `POST /api/reviews` | A stable `RATE_LIMITED` code, and the answers wait to save | `apps/api` tests + the `save-failed` study preview |
| The study session can't load | "Try again, or back to the dashboard" | The `load-error` preview, checked by axe |
| Send junk to any route | `400 INVALID_REQUEST`, no stack trace | Zod contracts on every route (from R9) |

At the time of the audit that was **1,034 unit tests** and **922 browser checks** (desktop and 375 px), all running in CI on every PR. I didn't plan for the test count to get that big. It just kind of happens when every bug gets a test that fails on the old code.

---

### Goal 2: Fine-Tune It (The Four States)

This was my favorite part of the reading, because I already had a tool for it and didn't know it had a name.

The reading says every screen is in one of four states: **default, loading, blank, error**. Since the dashboard redesign (#151), every big screen in Memli has a `?preview=` menu (dev only, see above) that renders the screen in a specific state with fake data. So I went through them and checked them against the four states:

* **Default:** the normal one, plus a `long-text` preview for every screen, because translated text can be up to 3x longer and I don't want Spanish UI to break the layout later.
* **Loading:** the catalog and course overview have `loading` previews that say what's happening ("Loading courses", "Loading the course") instead of a blank page. Honestly, this is the thinnest of the four. It's a line of text, not a skeleton, and it's the first thing I'd polish after the beta.
* **Blank:** this one I'd actually thought about. A brand-new learner sees **"Pick your first course"** on the dashboard instead of empty cards with zeros in them. The catalog has an `empty` preview ("No courses yet"), which I honestly hit for real on staging after the first deploy, before I imported the launch courses. Also: every sign-up now _starts_ from a course (#198), so a new learner almost never sees a blank dashboard at all. That's the best blank state: the one nobody lands on.
* **Error:** `load-error` and `save-failed` on the study screen. If answers don't save (offline, or rate limited), the learner is told, and the answers wait instead of disappearing.

The UI/UX clean-up part was smaller stuff, which is kind of the point of the [80/20 rule](https://asana.com/resources/pareto-principle-80-20-rule) article. The home page's main button said **"Claim Your Username"** (left over from early marketing) and went to `/signin`. It says **"Browse courses"** now and goes to `/courses`. The sign-up form asked for a "Name" with `autoComplete="name"`, so browsers offered people's full legal names, for a field that shows up next to shared mnemonics. It's "Display name" now. And the marketing header wraps long labels instead of scrolling sideways on a phone. None of that is a feature. All of it is the 20% that makes a stranger trust the app.

---

### Clean Code, Comments & Style Organization

#### Clean Code (Chapter 1)

The line from Chapter 1 that stuck with me is the idea that you can't go fast by writing a mess, because the mess slows you down right away. I felt that this month. The things that let me ship sign-in, a catalog, and a production database in one milestone were the boring things from earlier: one shared `@workspace/schemas` package that both the web app and the API import, so a request shape is written once; one `@workspace/core` that does all the FSRS math, so the browser and the API can't disagree; and Knip failing CI on any unused export, so dead code doesn't pile up while I'm busy.

The "leave it cleaner than you found it" idea (the Boy Scout rule) is basically how the audit worked. I didn't do a giant refactor week. Every PR that touched a screen fixed the small thing next to it.

#### Comments

The refine.dev article says good comments explain _why_, not _what_, and that a comment that repeats the code is just something that'll go stale. I agree so much that I made it a lint rule. Back in #146, I wrote a custom ESLint rule, `memli/max-comment-lines`, that fails on any comment longer than 2 lines. If the explanation needs more than that, it goes in a doc and the comment links to it. Here's a real one from `verify.yml` that I like, because it explains a trap, not the code:

```yaml
# This display name is the status-check context branch protection
# requires. Do not rename it without updating branch protection first.
name: validate
```

Rename that job and nothing in the YAML breaks, but every PR into `stage` and `main` would wait forever for a check that never shows up. That's the kind of thing worth a comment.

#### Style Organization (CSS)

The MDN article walks through ways to organize CSS as a project grows: a style guide, general styles first, then utilities, then components, and naming systems like BEM. Memli uses Tailwind, so it looks different, but the same layers are there in `packages/ui/src/styles/globals.css`:

1. **Tokens:** colors by _role_ (`bg-card`, `text-muted-foreground`, `bg-warning-container`), defined once under `:root` for light and `.dark` for dark.
2. **Base:** `@layer base` for the general stuff, like the global `:focus-visible` outline.
3. **Components:** shared shadcn/ui components in `@workspace/ui`, so a button is styled in one place.

What keeps it organized is a lint rule instead of a naming convention. `memli/no-restricted-classes` fails on raw palette classes (`bg-blue-600`), hex colors (`bg-[#0f172a]`), `text-xs`, `uppercase`, `order-*`, and left/right classes like `ml-4` (I use `ms-4` so the layout can flip for right-to-left languages someday). And `tokens.test.ts` fails if a new color token doesn't say what it sits on, so contrast gets checked.

---

### Integrating with Linters

The 4.4 steps mention "Style Lint" and ESLint. Here's my honest setup:

* **No Stylelint.** There's almost no hand-written CSS in Memli outside `globals.css`. The "style" lives in Tailwind classes inside TSX, which Stylelint can't see. So the style linting happens in ESLint, through the custom rule above.
* **ESLint + Prettier**, shared from `@workspace/eslint-config` so every package gets the same rules. Six custom rules in total, each with its own test file: comment length, restricted classes, touch-sized buttons (44 px minimum), buttons used as links, `useState` sprawl, and literal UI strings (so text is ready for translation).
* **They run three times:** Lefthook on commit (staged files only), CI on every PR, and CI again before every deploy.

I also looked at [Vite Plus](https://viteplus.dev/), which pulls Vite, Vitest, a linter, a formatter, and a task runner under one tool. It's tempting, since my `validate` job is a long list of separate steps. But my custom rules are written as ESLint plugins, and they're the part I actually care about. Switching the week of a beta release would be the opposite of the 80/20 rule. It's a good "after graduation" experiment, not a this-week one.

---

### Creating a README

The Bulldog Job article and GitHub's own README docs say pretty much the same thing: say what the project is, show it, and tell someone how to run it. I went and looked at a few repos I actually use (`ts-fsrs`, Hono, Better Auth) and the pattern is the same: one sentence on what it is, links, install, then deeper docs somewhere else.

The root [`README.md`](../../README.md) already has the live URLs (staging and production), the docs, the repo layout, and the branch strategy. The app's own [`dev/memli/README.md`](../../dev/memli/README.md) has setup, every script, and how the git hooks work. What I noticed doing this research is the part a stranger would trip on: you need `bun run db:setup` in `apps/api` before `bun run dev` works, and right now that's one line inside a table. _Update: fixed with #115._ The README now walks through first-time setup step by step (including the local secrets file and an invite code), lists every research note, and has a short "Try the beta" section on how to sign in and review.

---

### The Real-World Part: How Memli Actually Ships

The 4.4 assignment describes a branch flow and a PR to staging like it's a one-time event. In this repo it's just how every change works, and has since R1. Here's the real version, with real numbers.

#### Branches

`main` is production, `stage` is staging, and `dev` is where features come together. Every piece of work starts from a fresh `dev` and gets a branch named after its issue: `{issue#}-{type}-{slug}`, like `198-web-onboarding-signup_starts_from_course`. You can tell what a branch is for without opening it.

When a PR merges, `delete-merged-branch.yml` deletes the branch automatically, but skips the long-lived ones (`main`, `dev`, `stage`, `research`, `changelog`). So step 2.8 of the assignment ("delete the feature branch") is a workflow, not a chore I can forget.

#### Commits

Every commit starts with an area tag, so `git log --oneline` reads like a changelog:

```text
[api] db:create-invites and db:invites accept --target production, so the beta's production database can get its own invite codes.
[web:marketing] The marketing header wraps long labels instead of scrolling sideways...
[docs] Every sign-up starts from a course: the new way in in product-ux.md...
```

The rule I try to follow: say _what_ changed and _why_ in the subject, so nobody has to open the diff to understand it.

#### Issues With Tasks

Every issue has a `## Tasks` checklist and a `## Done when` checklist. When a commit finishes a task, that box gets checked in the same sitting. I treat the tasks as a guideline, not a contract, so if the work needs another step, the step gets added to the issue instead of done quietly.

#### Pull Requests & `Refs` vs `Closes`

This is the one place I do something different from the assignment on purpose. Step 3.2 says to put `Closes #26` in the staging PR. My feature PRs use **`Refs #N`** instead, and here's why: GitHub only auto-closes issues when the PR merges into the _default_ branch. That made issues close at the wrong time (or not at all), and they'd skip the staging review entirely.

So I wrote `project-board-sync.yml`. It moves issues across the [project board](https://github.com/users/hereisphil/projects/1/views/1) based on where the work actually is:

| Event | Board column | Issue |
| --- | --- | --- |
| PR opened into `dev` | In progress | open |
| PR merged into `dev` | Review | open |
| `dev` merged into `stage` | Staging | **closes** |
| `stage` merged into `main` | Done | closed |

An issue only closes on the staging merge if every box in it is checked. If I just mention an issue in a PR, it doesn't get closed by accident. And when the last issue in a milestone closes, `milestone-auto-close.yml` closes the milestone too. It's the same idea as `Closes #N`, just tied to staging instead of to whatever GitHub's default is.

#### Branch Protection

`stage` and `main` are both protected:

* The **`validate`** check has to pass, and the branch has to be up to date with its base first.
* **Signed commits** only.
* No force pushes and no deleting the branch, and the rules apply to me too (admins included). I can't "just this once" my way around it.

`validate` is the job from `verify.yml`, and it's the same gate every time: Prettier, a check that the Worker types match `wrangler.jsonc`, typecheck, ESLint, Vitest, a check that the database migrations match the schema, Knip, a production build, axe in Playwright, and a Wrangler dry run. It runs on every PR into `dev`, `stage`, and `main`, and then **again** inside the deploy, before anything ships.

#### Staging & Production Deploys

Merging into `stage` runs `staging.yml`. Merging into `main` runs `production.yml`. They're the same steps on purpose, just pointed at different Cloudflare resources:

1. Run `validate` again (a deploy never runs unverified code).
2. Apply the D1 migrations, so the schema is there before code that reads it.
3. Deploy the API Worker.
4. Deploy the gate Worker, which serves the web app and passes `/api/*` to the API.

That whole API half came from a real bug (#165). At first, staging only deployed the gate Worker. Every `/api/*` request fell through to the web app and got `index.html` back with a 200, so the dashboard just said it couldn't load. Now the order is written down in the workflow with a comment. Both deploys also queue instead of cancelling, so two merges can't deploy over each other.

#### By the Numbers

| What | Count |
| --- | --- |
| PRs merged in this repo | 102 |
| Promotion PRs into `stage` | 23 |
| Releases into `main` | 8 |
| Issues closed / still open | 67 / 26 |
| Staging deploys this week | 3 (each 10 to 14 minutes, most of it `validate` + axe) |

#### The Beta Release (and the Merge Conflict)

Here's how the actual beta went on Nov 22:

1. Feature work merged into `dev` all week (sign-in, the catalog, invite codes, every sign-up starting from a course).
2. [PR #201](https://github.com/hereisphil/2606-WDV349-CantuPhillip/pull/201) promoted `dev` → `stage`. Staging deployed and I checked it.
3. [PR #202](https://github.com/hereisphil/2606-WDV349-CantuPhillip/pull/202), `stage` → `main`... **conflicted**. In `README.md`, `.gitignore`, `verify.yml`, and `changelog.md`.

What happened: back in October, the "Public Repo Prep" release (#118) went into `main` as a **squash** merge. A squash makes one brand-new commit, so `main` had content that `stage` had never seen as history, even though `stage` had newer versions of the same files. A month later, Git didn't know which one won.

The fix was [PR #203](https://github.com/hereisphil/2606-WDV349-CantuPhillip/pull/203): merge `main` back into `stage`, keeping `stage`'s files exactly (I checked every line `main` had that `stage` didn't, and each one was just an older version). After that, #202 merged cleanly and kicked off the production deploy.

Lesson learned, and it's going in the postmortem: **promotion PRs use a merge commit, never a squash.** Squash is fine for a feature branch going into `dev`. Between long-lived branches, it plants a conflict that shows up a month later at the worst possible time.

---

### Beta Checklist (What's Left)

Per the 4.4 steps, here's where things stand. Unlike R8 and R9, these issues already exist, so this is a checklist instead of new issues.

- [x] Beta clean-up branches with PRs into `dev` (#113 audit, #114 staging verification, plus the fixes above)
- [x] ESLint, Prettier, and the style rules pass on every PR
- [x] Promote `dev` → `stage` and verify on staging ([PR #201](https://github.com/hereisphil/2606-WDV349-CantuPhillip/pull/201))
- [x] Promote `stage` → `main` ([PR #202](https://github.com/hereisphil/2606-WDV349-CantuPhillip/pull/202))
- [x] Check the production deploy and the live site after the release ([run 45109624875](https://github.com/hereisphil/2606-WDV349-CantuPhillip/actions/runs/45109624875) passed. `/courses` opens signed out on production, and staging still asks for its password)
- [x] #115: the [postmortem](../Postmortem.md), changelog, README refresh, and the `359 MS 4` milestone description
- [ ] Still open from the audit: security headers and a CSP ([#168](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/168)), pinning Actions to commit SHAs ([#171](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/171)), and registering a DMCA agent before sign-up opens to everyone

---

#### Reference Links

**Clean Code & Comments**<br />[Clean Code, Chapter 1 (O'Reilly)](https://learning.oreilly.com/library/view/clean-code-a/9780136083238/chapter01.xhtml#ch1lev1sec1) · [Writing Comments (refine.dev)](https://refine.dev/blog/code-comments/)

**CSS & Prioritizing**<br />[Organizing your CSS (MDN)](https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/Organizing) · [The Pareto Principle / 80-20 Rule (Asana)](https://asana.com/resources/pareto-principle-80-20-rule)

**Tooling & READMEs**<br />[Vite Plus](https://viteplus.dev/) · [How to Write a Good README (Bulldog Job)](https://bulldogjob.com/news/449-how-to-write-a-good-readme-for-your-github-project) · [About READMEs (GitHub Docs)](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)

**GitHub Docs**<br />[Linking a pull request to an issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue#linking-a-pull-request-to-an-issue-using-a-keyword) · [About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) · [About merge methods](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github)

**Memli Internal Documentation**<br />[Beta Release Audit](../BetaReleaseAudit.md) · [Staging Verification](../StagingVerification.md) · [Changelog](../changelog.md) · [R9: Innovation, Compliance & Security](./R9-Notes.md) · [R1: Feature Branch Workflow](./R1-Notes.md)

---

## Personal Research: What I'd Tell Myself in June

R1 was the feature branch workflow, and back then it was mostly a diagram: Feature → Dev → Stage → Main. Looking at it now, the diagram held up. What I didn't know in June is how much of the _work_ of that flow I'd end up handing to robots:

* **Branch clean-up** happens on merge (`delete-merged-branch.yml`).
* **The project board** moves itself and closes issues at the right time (`project-board-sync.yml`).
* **Milestones** close themselves when they're empty (`milestone-auto-close.yml`).
* **Dependencies** get a PR every Monday that goes through the same gate as my code (`dependency-update.yml`, from R9).
* **Deploys** happen on merge, and run the checks again first.

None of these are fancy. They're all short YAML files. But stacked together, the only things I do by hand are write the code, write the PR, and decide when to promote. Everything that's easy to forget is something a workflow does instead.

The one thing I'd add to R1 if I wrote it again is the merge-method lesson from this week. Pick how each branch merges (squash into `dev` is fine, merge commits between `dev`, `stage`, and `main`) and write it down _before_ the first release, not after the first conflict.

**Note:**<br />The production deploy for the beta ([run 45109624875](https://github.com/hereisphil/2606-WDV349-CantuPhillip/actions/runs/45109624875)) was still running when I first wrote this. It passed, and the beta is live at [memli.thereisphil.workers.dev](https://memli.thereisphil.workers.dev/).
