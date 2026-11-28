# Rebranding plan

**Related:** [README.md](./README.md) · [decision.md](./decision.md) · [research.md](./research.md) · [architecture.md](../architecture.md) · [security.md](../security.md) · [seo.md](../seo.md) · [aeo.md](../aeo.md) · [marketing.md](../marketing.md) · [i18n.md](../i18n.md) · issue #215 · issue #175

**Status:** planned 2026-11-28, not started. The tasks are in #215.

How Memli becomes LingoBlack everywhere: what carries the old name today, what the owner still has to decide, the six stages, the cutover, and how to go back if it fails. Paths are relative to `dev/memli/`, which this plan renames to `dev/lingoblack/` in Stage 4.

---

## Decision

| Question | Answer |
| --- | --- |
| How is it sequenced? | Six stages: checks, docs, identity, the name in the app, internal names, Cloudflare. Each stage can ship by itself |
| What ships first for learners? | The visible name (Stage 3). Internal names and Cloudflare follow |
| How many times does the address change? | Once. The Worker rename and the move to `lingoblack.com` are one cutover |
| Do learners lose anything? | No account data. They sign in again once, because the address changes |
| Are the databases renamed? | Recommended: no. See Open questions |
| Are old course documents rewritten? | No. `docs/research/`, `docs/designs/`, the postmortem and the changelog keep the name they were written under |
| Is the GitHub repository renamed? | No. It is the Full Sail course repository |
| What can go wrong? | A trademark conflict (stops the plan), a lost secret at cutover (signs everyone out for good), and a nightly job running twice. See Risks |
| Cost | The domain. Everything else is 0 USD |

---

## Principles

1. **Check before spending.** Trademark, handles and the Facebook page come before the domain.
2. **One coordinated pass per layer.** The roadmap's Phase 0 rule stands: no brand renames scattered through unrelated pull requests.
3. **Visible first.** A learner sees a title and a logo, never a package name. The name they see changes first.
4. **Change the address once.** Every address change signs learners out and breaks bookmarks, so the Worker rename waits for the domain.
5. **Keep what nobody sees, if changing it risks data.** A database's label is not worth a migration.
6. **Leave the record alone.** A research note from September describes Memli because that was its name.
7. **Rename is not redesign.** The name can ship on today's colours. The black diamond and the palette are their own stage.

---

## What carries the name today

Counted on 2026-11-28 with `git grep -i memli`: **998 matches in 164 files**. "FluentVine" appears 24 times in 13 files, and "Mnemno" 29 times in 7.

### By area

| Area | Files | Matches | Stage |
| --- | --- | --- | --- |
| `apps/web` | 34 | 98 | 3 (visible), 4 (tests, storage keys) |
| `apps/api` | 28 | 124 | 4, 5 |
| `packages/schemas` | 11 | 27 | 4 |
| `packages/eslint-config` | 7 | 22 | 4 |
| `packages/core`, `ui`, `typescript-config` | 8 | 10 | 4 |
| Root config: `package.json`, `wrangler.jsonc`, `worker-configuration.d.ts`, `src/index.ts` | 4 | 9 | 4, 5 |
| `.cursor/rules` and `.cursor/skills` | 11 | 20 | 4 |
| `dev/memli/docs` (these plans) | 16 | 219 | 1 (the decision), 3 (the name) |
| `.github/workflows` | 4 | 27 | 4 (paths), 5 (Worker names) |
| `lefthook.yml`, `.gitignore`, root and `dev/` READMEs, both `CLAUDE.md` | 6 | 34 | 4 |
| `docs/` at the repository root (course documents) | 34 | 397 | Not rewritten. See below |

### Things that are more than text

| What | Today | Why it needs care |
| --- | --- | --- |
| The app folder | `dev/memli/` | Four workflows, `lefthook.yml`, `.gitignore` and both `CLAUDE.md` files hard-code the path |
| Gate Workers | `memli` (production), `memli-staging` | The name is the address: `memli.thereisphil.workers.dev` |
| API Workers | `memli-api-production`, `memli-api-staging` | Reached only through a service binding that names them. Each has a nightly cron |
| D1 databases | `memli-production`, `memli-staging`, and `memli` locally | They hold every learner's account and progress |
| Secrets | `BETTER_AUTH_SECRET` on each API Worker. `BASIC_AUTH_USER` and `BASIC_AUTH_PASS` on the staging gate | Secrets belong to a Worker. A new Worker starts with none |
| `BETTER_AUTH_URL` | The `workers.dev` address, per environment | Sign-in breaks if it does not match the address the browser is on |
| Staging gate realm | `"Memli Staging"` in `src/index.ts` | Shown in the browser's password prompt |
| Starter mnemonic author | A `users` row: id `usr_memli`, name "Memli", `authors@memli.invalid` | The name is shown as the credit on every starter mnemonic. The id is stored on each one |
| Course file format | `"format": "memli-course/1"` in `packages/schemas` and both starter courses | The importer rejects a file whose tag it does not know |
| ESLint plugin | `eslint-plugin-memli`, six rules named `memli/...` | Every `eslint-disable` comment and config that names a rule |
| Browser storage keys | `memli.invite`, `memli:pseudo` | Stored per address, so they are lost at the cutover whatever they are called |
| Test fixtures | `@memli.test` and `@seed.memli.test` addresses, about 45 uses | Mechanical |
| Cursor rule file | `.cursor/rules/memli-stack.mdc`, imported by `CLAUDE.md` | The import must change with the file name |
| Favicon | `/vite.svg`, the build tool's default | There has never been a real one |
| Brand mark | `BrandMark`: a book icon and the word "Memli" | The one component that draws the logo |
| A leftover worktree | `.claude/worktrees/happy-neumann-ba2a66` | It holds a copy of the old folder. Remove it before the folder moves |

### What does not change

- **The GitHub repository,** `hereisphil/2606-WDV349-CantuPhillip`.
- **The `@workspace/*` packages** and the `web` and `api` app names. None carries the brand.
- **Doc file names.** `seo.md` stays `seo.md`, so links and issues don't rot.
- **The D1 database ids,** whatever is decided about their names.
- **Course documents at the repository root:** `docs/research/` (R1 to R14), `docs/designs/`, `Postmortem.md`, `BetaReleaseAudit.md`, `StagingVerification.md`, `TechStack.md`, `ProjectProposal.md` and `changelog.md`. They are a dated record. `docs/README.md` gets one line saying the product was called Memli when they were written.
- **Closed issues and merged pull requests.**

---

## Open questions

Each has a recommendation. The owner decides in Stage 0.

| # | Question | Options | Recommendation |
| --- | --- | --- | --- |
| 1 | Rename the D1 databases? | **Keep** `memli-production` and `memli-staging`. Or **move** the data: create new databases, export, import, verify, switch the binding | Keep. No learner or search engine ever sees the name. No rename command was found: the documented route is export and import, and the export can make the database unavailable while it runs (see Cloudflare notes). Add a comment in `apps/api/wrangler.jsonc` saying the name is historical |
| 2 | Who are the starter mnemonics credited to? | "LingoBlack", or **"Klopo"** | Klopo. It gives the mascot a first job at no cost. Either way the display name and email change with a migration, and the id `usr_memli` stays, because it is stored on every starter mnemonic and nobody sees it |
| 3 | Keep reading the old course format tag? | **Rename outright** to `lingoblack-course/1`. Or accept both | Rename outright. The only course files that exist are the two in this repository, and learner-made courses are not built (#187) |
| 4 | Does the app go black? | **A:** only the mark is black, the tokens stay. **B:** the navy hero and dark background move toward black, amber stays the main button. **C:** a black and white interface with amber as the one accent | A for the rename, so Stage 3 is not blocked. Then B as the Stage 2 design task, measured against WCAG 2.2 AA in both themes |
| 5 | Draw the identity or hire? | The owner draws the diamond and the wordmark, and hires for Klopo. Or hires for all of it | Draw the diamond and wordmark: it is one shape and one typeface. Klopo is a character and is worth a designer when there is a budget. [marketing.md](../marketing.md) has the notes on hiring through Upwork and Fiverr |
| 6 | Where is the proverb hidden? | The 404 page, the browser console, the page a learner sees after a long streak, or the About page's last line | Owner's choice. It should be found, not announced |
| 7 | Which other domains? | `lingoblack.app`, `klopodo.com` | None yet. The budget is 0 USD and `lingoblack.com` is the one that matters |

---

## The stages

### Stage 0: checks before spending (owner)

Nothing here needs code, and nothing after it should start until the first item is clean.

1. **Trademark.** Search the USPTO trademark database for LINGOBLACK, LINGO BLACK and KLOPODO. The classes that matter are 9 (software) and 41 (education). Record what was searched, the date and the result in [decision.md](./decision.md). A live mark for language-learning software stops this plan.
2. **The Facebook page.** Open "Lingo Black- SA" (@LingoBlackOfficial) and record what it is.
3. **Handles.** Check X, LinkedIn, Instagram, YouTube and GitHub. Pick one handle that is free on all of them. If `lingoblack` is not, decide the fallback once (`lingoblackapp`, `getlingoblack`) and use it everywhere.
4. **Say it aloud.** Ask five people to read "LingoBlack" and "Klopodo" cold. Mnemno failed this test.
5. **Buy `lingoblack.com`** and add it to Cloudflare. This is also the first task of #175. Check the price at purchase.
6. **Answer the open questions** above and record the answers in this file.

Exit: the trademark result is written down, the domain is owned, and the seven questions have answers.

### Stage 1: docs

1. Write this folder.
2. Record the decision in the roadmap, the docs index, both READMEs, the two Cursor rules that mention the brand, and the SEO, AEO, marketing, architecture, mobile and product plans.

The docs keep saying "Memli" where they describe what is built, because that is still its name in the code. They change with the code in Stage 3 and Stage 4.

Exit: no doc calls FluentVine the planned brand, and each one that touches the brand links here.

### Stage 2: identity

1. **The mark.** A black diamond and the word "LingoBlack", as SVG. It must read at 16 pixels, in one colour, on light and on dark.
2. **`BrandMark`.** Replace the book icon and the word. Keep `translate="no"`.
3. **Icons and images.** A favicon to replace `/vite.svg`, an app icon, a social share image, and the `theme-color` values in `index.html`.
4. **The palette (open question 4).** Whatever is chosen, both themes are checked: 4.5:1 for body text, 3:1 for large text and for the edges of controls, and a visible focus ring. The amber main button on a navy hero was chosen in #151 after testing with four respondents, so a change to it needs a reason.
5. **Klopo's brief.** Who he is, how he talks, where he appears and where he never does, with example lines in `en` and `es-419`. The rules in [decision.md](./decision.md) are the start.
6. **Klopo's art.** At least one pose that works small.
7. **Write it down.** Update `.cursor/rules/ui-design.mdc` and add the identity to `docs/designs/`.

Exit: the mark, the icons and the palette decision exist. Klopo's art can follow later, because nothing ships with a placeholder character.

Stage 2 and Stage 3 can run side by side if question 4 is answered "A".

### Stage 3: the name in the app

1. **One constant.** Add the brand name, the short name and the mascot's name next to each other in `apps/web/src/lib/`. [seo.md](../seo.md) and [aeo.md](../aeo.md) already plan a brand constant in `seo.ts`, so this is the same one.
2. **Replace the literals** in `apps/web`: the marketing pages, the catalog, the dashboard greeting, the auth screens and their messages, the footer and the preview switchers. `index.html` gets the new title.
3. **Legal pages.** Privacy Policy, Terms and Code of Conduct name the service. Each gets the new name, one sentence saying it was formerly Memli, and a new effective date.
4. **The staging gate's realm** in `src/index.ts`.
5. **Translations.** Every changed message changes in `es-419` too. The name and "Klopo" are not translated. Lines that rely on an English pun ("served black") get a real translation, not a literal one.
6. **The easter egg.** The proverb in Esperanto, marked `lang="eo"`, with its translation from the message catalog.
7. **READMEs and docs.** Now the docs can say LingoBlack where they describe the product.
8. **Tests and a look.** Update the unit and Playwright tests that assert on the name, then verify in the browser at phone and desktop widths, in both themes.

Exit: a learner sees "LingoBlack" on every screen, in the tab title and in the legal pages, and "Memli" only in the "formerly" sentence.

### Stage 4: internal names

One pull request, opened when no other feature branch is in flight, because it moves every file.

1. **Remove the stale worktree** under `.claude/worktrees/`.
2. **Move the folder:** `git mv dev/memli dev/lingoblack`. Untracked local files move with it: `.cf/` (the invite lists), `.wrangler/`, `.staging-test-learners.local` and `node_modules`.
3. **Fix the paths:** `verify.yml`, `staging.yml`, `production.yml`, `dependency-update.yml`, `lefthook.yml`, `.gitignore`, the root `CLAUDE.md`, `dev/README.md`, the root `README.md`, and the links from `docs/` into the app folder.
4. **Rename** the root package, `eslint-plugin-memli` and its six rules (with every `eslint-disable` that names one), and `.cursor/rules/memli-stack.mdc` with its import in `CLAUDE.md`.
5. **Rename the mechanical strings:** test fixture domains, the two storage keys, the Vite plugin name `memli:dev-only-guard`, and the import script's temp folder prefix.
6. **The course format tag** (open question 3): `packages/schemas`, both starter courses, `docs/course-files.md` and `docs/course-file.example.json`.
7. **The starter mnemonic author** (open question 2): a migration that changes the display name and email, and the constant in `apps/api/src/import/course-import.ts`.
8. **Verify:** `bun install`, `bun run cf-typegen`, typecheck, lint, knip, the unit tests and the Playwright tests. Then `git grep -i memli` and account for every remaining match.

Exit: the only matches left for "memli" are the Cloudflare names (Stage 5), the "formerly Memli" sentences, `usr_memli`, the database names if kept, and the course documents.

A scheduled dependency update pull request touches paths under the app folder. Merge or close it before this stage, and expect the next one to be clean.

### Stage 5: Cloudflare, with the domain (#175)

Staging goes first and proves every step.

1. **Config.** In both `wrangler.jsonc` files: `memli` becomes `lingoblack`, `memli-staging` becomes `lingoblack-staging`, `memli-api` becomes `lingoblack-api`, and the service bindings point at `lingoblack-api-production` and `lingoblack-api-staging`. Update the step names in `staging.yml` and `production.yml`, and regenerate the Worker types.
2. **Deploy staging.** The API Worker first, then the gate, as the workflow already orders them. This creates new Workers. It does not rename the old ones.
3. **Set the staging secrets again:** `BETTER_AUTH_SECRET` on the API Worker (the **same value** as before), and `BASIC_AUTH_USER` and `BASIC_AUTH_PASS` on the gate.
4. **Point `BETTER_AUTH_URL`** at the new staging address and verify: the password prompt, sign-up, sign-in, a study session, and the security checks in `docs/StagingVerification.md`.
5. **Stop the old staging API Worker's cron,** or delete that Worker, so the nightly job does not run twice on one database.
6. **Production,** the same way, in a quiet hour: deploy the API Worker, set `BETTER_AUTH_SECRET` to the same value, deploy the gate, attach `lingoblack.com` as a custom domain, and set `BETTER_AUTH_URL` to `https://lingoblack.com`.
7. **Redirect the old address.** Replace the old `memli` Worker's code with a permanent redirect to `lingoblack.com`, keeping the path. Leave it for 30 days.
8. **Tell the beta learners:** the new address, and that they sign in again with the same email and password. There is no email service yet (#175), so this goes out the way the invites did.
9. **Apply the D1 decision** (open question 1). If the names are kept, add the comment and stop.
10. **After 30 days,** delete `memli`, `memli-staging`, `memli-api-production` and `memli-api-staging`.

Exit: `https://lingoblack.com` serves production, staging is on its new address, the old address redirects, and no cron runs twice.

### Stage 6: off the site

1. **Claim the handle** on each network, make the LinkedIn Page, and set the repository description.
2. **Update the open issues** that wait on "the brand decision" (#212, #213, #214) or name Memli in their titles (#211, #212, #214). Change the wording, not the scope.
3. **Search engines.** Add `lingoblack.com` to Google Search Console and Bing Webmaster Tools as #212 plans.
4. **Answer engines.** Run the four branded prompts from [aeo.md](../aeo.md) with the new name, with web search on and off, and log what each assistant says "LingoBlack" is. On day one the honest expectation is that they describe something else or nothing.
5. **Listings and print** from [marketing.md](../marketing.md) can now start: they were waiting for a name that won't change.

Exit: the name is the same on the site, the handles and the listings.

---

## Cloudflare notes

Read on 2026-11-28. Check each against Cloudflare's current documentation before Stage 5, because two of them rest on community sources.

| Question | What was found | Source |
| --- | --- | --- |
| Does changing `name` in the config rename a Worker? | No. Deploying under a new name creates a new Worker, and the old one keeps serving | A Wrangler GitHub issue and several project write-ups. Not an official page |
| Can a Worker be renamed in the dashboard? | Unverified. A permissions page says the Editor role can "rename existing Workers", and does not say how | Cloudflare Workers docs, roles and permissions |
| Do secrets move to a new Worker? | No. Secrets are stored per Worker | Project write-ups |
| Can a D1 database be renamed? | No command for it was found. A community tool renames by creating a new database, exporting, importing, verifying and deleting the original, and says D1 does not support renaming | A community project. No official statement was found |
| How is a D1 database copied? | `wrangler d1 export <name> --remote --output=<file>`, then `wrangler d1 execute <new> --remote --file=<file>` into a database created first | Cloudflare D1 docs, Wrangler commands |
| Is the database usable during an export? | The API reference says it may be unavailable to serve queries while the export runs | Cloudflare API reference, D1 export |

If the dashboard does offer a rename that keeps a Worker's secrets, Stage 5 gets simpler: steps 3 and 7 change, and the rest stands.

---

## What a learner notices

| At | They see |
| --- | --- |
| Stage 3 | A new name and, if Stage 2 is done, a new logo. Same address, still signed in |
| Stage 4 | Nothing |
| Stage 5 | A new address. The old one redirects. They sign in once, with the same password. Their courses, progress and streak are as they left them. Their theme choice resets, because browser storage belongs to an address |
| Stage 6 | Nothing |

---

## Rolling back

| Stage | How to go back |
| --- | --- |
| 1, 3, 4 | Revert the pull request. Nothing outside the repository changed |
| 2 | The old `BrandMark` is one revert away |
| 5, before the redirect | The old Workers are still running on the old address with their secrets. Point the workflows back and redeploy |
| 5, after the redirect | Redeploy the old gate Worker's real code from the commit before step 7. This is why the old Workers stay for 30 days |
| 5, if D1 data was moved | The old databases are untouched until deleted. Switch the binding back. Anything written to the new database since the move is lost, which is the reason to recommend keeping the names |

---

## Risks

| Risk | How likely | What limits it |
| --- | --- | --- |
| A live trademark for LingoBlack in software or education | Unknown. Not searched | Stage 0, before any money or code |
| `BETTER_AUTH_SECRET` is set to a new value on the new Worker | Easy to do by accident | Every existing session and anything else signed with it stops working. The plan says "same value" at both places it is set, and staging proves the step first |
| The nightly cron runs on the old and the new API Worker | Certain, unless step 5 is done | Stop the old cron the day the new Worker is verified |
| Learners don't find the new address | Low. The beta is small and invite-only | The 30-day redirect and a message to each learner |
| The folder move collides with open branches | Likely if timing is ignored | Stage 4 runs alone, right after a merge to `dev` |
| The name stays ambiguous in search | Possible | One word everywhere, a real site on the exact domain, and the brand search check in #212 |
| A half-renamed product: new name on screen, old name in an email or a legal page | Likely without a final sweep | The `git grep` at the end of Stage 4, and the exit line of each stage |
| The redesign grows and delays the rename | Likely if they are tied together | Open question 4, option A: the rename ships on today's colours |

---

## Measuring that it worked

1. `git grep -i memli` returns only the matches the plan allows, and `git grep -i fluentvine` returns only this folder and the course documents.
2. Every public page's title ends in "LingoBlack".
3. The four branded prompts in [aeo.md](../aeo.md) are logged for the new name.
4. A brand search for "lingoblack" shows the site first. Checked in Search Console and Bing Webmaster Tools under #212, and it may take weeks.
5. No learner has reported being unable to sign in after the cutover.
