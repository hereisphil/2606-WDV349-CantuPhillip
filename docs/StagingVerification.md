# Staging Verification: Beta Release

Module 4 (`359 MS 4`), issue [#114](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/114). Checked on 21 November 2026 in Google Chrome, on the build the Beta Release audit ([#113](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/113)) signed off.

**Result: staging shows the beta loop.** A learner can find a course signed out, sign up, land in that course, study, and keep their progress after a refresh. One small wording bug was found and fixed.

## The build

| What | Where |
| --- | --- |
| Promotion PR, `dev` → `stage` | [PR #195](https://github.com/hereisphil/2606-WDV349-CantuPhillip/pull/195). `validate` passed in 10 minutes. Merged as `e25f8a6`. |
| Staging deploy | [Run 44959338996](https://github.com/hereisphil/2606-WDV349-CantuPhillip/actions/runs/44959338996). `validate` and `deploy-to-staging` both passed: D1 migrations, then `memli-api-staging`, then the gate Worker. |
| Staging site | [memli-staging.thereisphil.workers.dev](https://memli-staging.thereisphil.workers.dev/), behind HTTP basic auth |
| New build is live | The home page's main button reads **Browse courses** (it read **Claim Your Username** before the deploy). |

## Launch courses

Staging's catalog was empty after the deploy ("No courses yet"), so there was nothing to study. Both launch courses were imported from `dev/lingoblack/apps/api`:

```bash
bun run db:import-course courses/spanish-starter.json --target staging --yes
bun run db:import-course courses/french-starter.json --target staging --yes
```

| Course | Words | Starter mnemonics | Catalog |
| --- | --- | --- | --- |
| Spanish Starter (`spanish-starter`) | 130 | 10 | published |
| French Starter (`french-starter`) | 128 | 10 | published |

Production still has no database. Its import waits on the production API task in #114.

## 1. Signed in: study, refresh, progress stays

Signed in as an existing staging test learner.

| Step | URL | Result |
| --- | --- | --- |
| Open the dashboard | `/dashboard` | ✅ "Pick your first course": this learner had none yet |
| Open the catalog | `/courses` | ✅ French Starter and Spanish Starter listed |
| Open a course overview | `/courses/spanish-starter` | ✅ Start learning, Add to my courses, and the first words |
| Tap **Start learning** | `/study/spanish-starter?mode=learn` | ✅ "hola", 10 words left |
| Type "hello", Enter, then **Got it** | same | ✅ "Correct!", then `POST /api/reviews` answered 200, and 9 words left |
| Refresh the study page | same | ✅ Still 9 words left, starting at "gracias". "hola" did not come back. |
| Open the dashboard | `/dashboard` | ✅ Spanish Starter, "9 new words to learn", "1 of 130 words started", and today marked as studied under This week |

## 2. Signed out: catalog, sign-up, land in the course

Signed out in Chrome, past the staging gate.

| Step | URL | Result |
| --- | --- | --- |
| Home, then **Courses** in the header | `/` → `/courses` | ✅ Header shows Sign in. Both courses listed. |
| Open a course overview | `/courses/french-starter` | ✅ **Start learning**, with "First, you'll make an account." under it |
| Tap **Start learning** | `/signup?redirect=%2Fstudy%2Ffrench-starter%3Fmode%3Dlearn` | ✅ Create your account, with the course kept in `redirect` and a back link to French Starter |
| Fill in display name, email, password, tick the age and Terms box, **Create account** | → `/study/french-starter?mode=learn` | ✅ Landed in French Starter: "bonjour", 10 words left |
| Open the dashboard | `/dashboard` | ✅ "Welcome to Memli, Beta Signup Test". The course is listed after its first saved review or **Add to my courses**, as designed. |

The new test learner uses an `example.com` address. Its details are kept out of the repository, in the untracked `dev/lingoblack/.staging-test-learners.local`.

## Fixed

| Problem | Fix |
| --- | --- |
| This week said "1 of 50 word today", and the day's screen reader label "Saturday, 1 of 50 word, today". The plural followed the words studied, but "word" belongs to the goal. | `ThisWeek.tsx` picks the plural from the goal: "1 of 50 words today". A new test in `apps/web/e2e/api-sync.spec.ts` studies one word and checks both lines. It fails on the old wording. Commit `0f5ac69`, on staging with the next promotion. |

## Notes

- The first page load in a fresh Chrome tab showed Chrome's error page once. The next load worked, and every request after it answered 200. It did not happen again.
- Nothing else needed fixing. Every API call seen in the network log answered 200.
