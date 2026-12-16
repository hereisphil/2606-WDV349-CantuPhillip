# Homepage redesign, fuller version: mockups (#292)

**Status:** approved by Phil on 2026-12-11 and **built** in #292, merged on 2026-12-13. It is the homepage at [lingoblack.com](https://lingoblack.com/) today. The answers are under each question at the end. "Built", at the end, says where the code differs from these pictures.

**Builds on:** [the approved mockups](../README.md). The hero and the demo card are the ones approved there, with one addition: a status pill above the mark.

Phil approved the first mockups, then asked for more. The whole page at 1440 × 900 was the hero, three step cards, three feature cards and the footer: better than today, but still a thin page. His Hgraph redesign shows the difference between a minimal landing page and one that sells: a stats row, numbered steps, a grid of proof, a quote, two paths side by side, a dark feature band, a FAQ and a large closing call to action. This version gives LingoBlack the same structure, in its own colors and with its own facts.

## How these were made

The same way as the first mockups: the real homepage, with the approved hero and demo card, and new sections added in the browser with the app's own tokens. The picture of a cat is the course's real meaning picture (`/meaning-pictures/cat.svg`), and both stories are real ones. Full-page pictures hide the header's amber "Browse courses": a full-page screenshot stretches the window, so the header can't tell that the hero's button is on screen.

**Every number and claim is true today,** taken from the course files and the app:

| On the page | Where from |
| --- | --- |
| 2 courses, Spanish and French | `apps/api/courses/`: Spanish Starter and French Starter |
| 258 words, each in a real sentence | 130 and 128 cards, every one with an `example` |
| 140 memory stories written so far | 70 and 70 cards with a story |
| 4 ways to practice | `EXERCISES` in `@workspace/core`: meaning typed, listening flip, term typed, picture flip |
| A typo or a missing accent counts as close | The Evaluator's `near` verdict ("So close! Just a typo.") |
| Invite-only beta | `docs/roadmap.md` (#191) |
| Focus mode, light and dark, keyboard shortcuts | The study session (#290), the theme menu, `useShortcutKeys` |
| Daily goal, days of study | The dashboard |

No testimonials, no user counts and no ratings: LingoBlack has none yet, and making them up would break the FTC rule `docs/marketing.md` cites. The quote is a memory story from the course itself, not a customer.

## The page

| Light | Dark |
| --- | --- |
| ![The whole fuller homepage at 1440 × 900, light theme](./fuller-1440x900-full.png) | ![The whole fuller homepage at 1440 × 900, dark theme](./fuller-dark-1440x900-full.png) |

| Phone, light | Phone, dark |
| --- | --- |
| ![The whole fuller homepage on a phone, light theme](./fuller-375x812-full.png) | ![The whole fuller homepage on a phone, dark theme](./fuller-dark-375x812-full.png) |

Also: [the first screen at 1440 × 900](./fuller-1440x900.png), [the whole page at 1280 × 800](./fuller-1280x800-full.png) and [right to left](./fuller-rtl-1440x900-full.png).

| Size | Today | First mockups | This version |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 2,830 px | 2,585 px | 5,967 px |
| 1280 × 800 | 2,730 px | 2,485 px | 5,867 px |
| 375 × 812 | 3,774 px | 4,008 px | 9,498 px |

The first screen doesn't change: the amber button is at y 594 to 650 at 1440 × 900 (the pill moves it 32 px down), and at y 614 to 670 on a phone.

## Section by section

Each section is named with the Hgraph section it follows.

| # | Section | Like Hgraph's | What it shows |
| --- | --- | --- | --- |
| 1 | **Hero** | The hero, with its "14 chains, one API key" pill | As approved, plus a pill: "Invite-only beta · Spanish and French", with an amber dot |
| 2 | **Stats strip** | "14 · 22M+ · 5 · 250K" | 2 courses, 258 words, 140 stories, 4 ways to practice. Four columns on desktop, two by two on a phone |
| 3 | **How it works** (`#why-mnemonics`) | "From raw chains to one query", 01 to 04 | Four numbered steps under a dark rule: meet it with a story, recall it, say how well you knew it, it comes back on time |
| 4 | **Four ways to practice** | The stats grid and the chain chips | One card per exercise, each with a small preview: type the meaning (gato, "ca"), listen and recall, name the picture (the cat), type the word (cat, "gat"). Under them: "A typo or a missing accent counts as close, not wrong." |
| 5 | **A story** | The customer quote | A large memory story from Spanish Starter, its keyword highlighted as in the session: "Eat too much and you fall into a food **coma**: **comer**, to eat." Then "Read it once, and comer stays. 70 of Spanish Starter's 130 words have a story so far. The plan is one for every word." |
| 6 | **Two ways to study** | "Two ways to work with Hgraph" | Learn (light card): a few at a time, every word in a sentence, skip what you know. Review (black card): words come back on time, a daily goal, days of study |
| 7 | **Made for a few minutes a day** | "Point your AI at onchain data" | A black band: "Study anywhere, in short bursts", chips for phone and computer, hearing every word, light and dark, focus mode. Beside them, the keyboard shortcuts |
| 8 | **Questions, answered** | "Questions, answered" | Six questions, the first one open (answers in question 1 below) |
| 9 | **Closing band** | "Get your key. Run a query." | A large black band: "Your first word **is waiting.**", the amber "Pick your first course" and an outline "See every course". It takes the place of the footer's own "Ready to stop forgetting?" |
| 10 | **Footer** | The footer | As today, without its call to action |

The page alternates its grounds as Hgraph's does: the light page, a white band for the story, black panels for the hero, the Review card, the feature band and the closing band.

## Rules this version keeps

- **One amber button per screen.** The hero's and the closing band's are thousands of pixels apart. The header's amber button already hides while the hero's is on screen. It has to hide for the closing band's too: `useReportHeroCta` watches one button today, and would watch both.
- **Floors.** Sentences and gray text at 16 px and up. 14 px only for the short labels above headings ("How it works") and the keys, at weight 600. Sentence case everywhere. Every sentence is 12 words or fewer. FAQ rows are 56 px tall.
- **Role tokens only.** Black panels are `bg-hero`. The amber dot, the amber eyebrows on black and "is waiting." are `--cta`. Blue eyebrows and step numbers are `--emphasis`. No new colors.
- **Right to left.** Every section flips. One fix for the build: the key labels need `dir="ltr"`, or "1 to 4" reads "to 4 1".

## To build (not in the pictures)

- **Numbers from the data, not typed in.** The stats strip and "70 of 130" should be counted from the course files at build time, so they stay true as stories are written (#242).
- **The FAQ** is a real disclosure (`<details>` or the shadcn Accordion), one open at a time, each question a 56 px button. Its questions and answers can become `FAQPage` structured data through #212 and #214.
- **The keyboard panel** shows only where there is a fine pointer (`pointer-fine:`), as the session's own shortcut hints do. On a phone the band keeps its chips.
- **Motion** as approved: each section eases in once as it scrolls into view, and nothing moves with reduced motion. The stats strip's numbers don't count up: a counting number is motion that says nothing.
- **The nav links** "Why Mnemonics?" and "Features" point at sections that change. "Why Mnemonics?" still lands on How it works. "Features" would land on Four ways to practice, which takes the id `features`.

## Open questions, answered 2026-12-11

1. **The FAQ answers.** Only the first is drawn open. My drafts, each true today:
   - *How do I join?* "LingoBlack is in an invite-only beta. You need an invite code to sign up."
   - *How much does it cost?* **Phil's call.** Pricing isn't set (`/pricing` says it is coming). I'd say "The beta is free. Pricing comes later, and we'll tell you first." only if that is the plan.
   - *Which languages can I learn?* "Spanish and French, from English, for now."
   - *What is a memory story?* "A short story that links a new word to one you already know."
   - *Can I share the courses?* "Yes. Every course is licensed CC BY 4.0. Share it with credit."

   **Answer:** the drafts, with pricing as "The beta is free. Pricing after the beta isn't decided yet." Any other pricing, subscription or date is still to be decided, so the page names none.
2. **"140 stories written so far."** Showing the count is honest, and it grows. The other way is to leave it out until every word has one. I recommend showing it: the caption under the story already says the plan.
   **Answer:** as recommended, shown.
3. **The closing band's amber button** repeats the hero's. Hgraph does the same. I recommend keeping it, with the header's button hiding while it is on screen.
   **Answer:** as recommended.
4. **Length on a phone.** The page is 9,498 px tall on a phone, two and a half times today's. Everything is in one column, so nothing is hard to read, only long. If it is too much, "Two ways to study" is the first section I'd drop: the steps and the band say most of it.
   **Answer:** keep every section.
5. **The pill** says "Invite-only beta". It comes off, or changes, when sign-up opens.
   **Answer:** as drawn.
6. **Which version to build.** (a) This one, whole; (b) the approved version first, then these sections in a second pass. I recommend (b): the hero, the demo, the motion and sign out stay this issue's tasks, and the sections below the hero are mostly copy that goes through #212 and #214 anyway.
   **Answer:** (a), build this version now, whole, with a commit for each step.

## Built

Built on 2026-12-11. The page follows these pictures, with four differences:

- **The closing band has one link.** The pictures had "See every course" beside the amber button, but both opened `/courses`. It has the hero's hint instead: "See every course first. No account needed." A signed-in learner reads "Your next word is waiting." and "Go to your dashboard".
- **The numbers are counted when the site is built,** from `apps/api/courses/*.json` (`apps/web/course-stats.ts`). The stats strip and the quote's caption stay true as stories are written.
- **The keyboard panel shows only with a mouse or trackpad** (`pointer: fine`). A phone has no keys to press.
- **The homepage's footer is links alone.** The closing band is its call to action. On other pages the footer's button says "Start learning free".

The checks that hold it there: `floors.spec.ts`, `pseudo.spec.ts` and `marketing.a11y.spec.ts` walk every step of the demo, and `marketing-hero.spec.ts` checks that the largest paint is the headline, which never fades in.
