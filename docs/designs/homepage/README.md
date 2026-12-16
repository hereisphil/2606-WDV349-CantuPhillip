# Homepage redesign: mockups (#292)

**Status:** approved by Phil on 2026-12-11, as proposed: every open question takes the recommended answer. Phil then asked for a fuller version of the page below the hero, with more information and marketing, drawn from his own Hgraph redesign. That version is in [fuller/](./fuller/README.md). It keeps this hero and demo card, adds a status pill above the mark, and replaces everything below the hero. **Built** from the fuller version, and merged on 2026-12-13.

**Issue:** [#292](https://github.com/hereisphil/lingoblack/issues/292). **Related:** #212 and #214 (search and answer engines see the headline), #225 (Klopo's art), #293 (the sign-up hero this one matches).

The hero becomes a black panel, the brand's amber on the ink ramp. The headline and its amber button sit on the start side. On the end side is a demo card that works: the visitor meets "gato", flips it, reads its story and says how well they knew it. The page below explains the three steps instead of showing a picture of a card.

## How these were made

Each picture is the real homepage, signed out, in the light theme unless it says dark. The real header, logo, headline, amber button, hint and links are on it, and so are the real Features section and footer. A Playwright script moved those parts into the proposed layout in the browser, using the app's own tokens (`--hero`, `--hero-border`, `--hero-shadow`, `--cta`, `mark-on-hero`), and took the screenshot. The demo card is built from the study session's own markup: the pronunciation button, the mnemonic picture, the story with its highlight, and the outline outcome buttons, copied from the `meet` and `listening-flipped` previews. So every size and line break is what the browser drew. The dev tools are hidden.

The due times on the buttons are real. They come from `previewOutcomeDue` for a word never studied, the same call the session's outcome dock makes.

## Before and after

| Today | Proposed |
| --- | --- |
| ![Homepage today at 1440 × 900: a centered headline with "Vocabulary." in blue, and an empty band under it](./before-1440x900.png) | ![Homepage proposed at 1440 × 900: a black hero panel with the headline and amber button on the start side, the gato demo card on the end side](./home-1440x900.png) |
| ![Homepage today at 1280 × 800](./before-1280x800.png) | ![Homepage proposed at 1280 × 800](./home-1280x800.png) |
| ![Homepage today on a phone](./before-375x812.png) | ![Homepage proposed on a phone: the black panel, with the amber button on the first screen](./home-375x812.png) |

Measured in the same browser:

| Size | Black panel | Amber button | Demo card | Page height |
| --- | --- | --- | --- | ---: |
| 1440 × 900 | y 92 to 856 | y 562 to 618 | y 211 to 737 | 2,585 px (today 2,830) |
| 1280 × 800 | y 92 to 756 | y 512 to 568 | y 161 to 687 | 2,485 px (today 2,730) |
| 375 × 812 | y 92 to 1,150 | y 528 to 584 | y 748 to 1,129 | 4,008 px (today 3,774) |

On desktop the whole demo, every state, is on the first screen. On a phone the amber button is on the first screen and the card starts under it.

## The demo card, step by step

| 1. Meet the word | 2. Flip: its meaning and story | 3. Say how well you knew it |
| --- | --- | --- |
| ![The card shows gato, its grammar, a pronunciation button and "Show answer"](./home-1440x900.png) | ![The card shows gato, cat, the sombrero cat picture, its story, and four choices with when the word comes back](./home-flipped-1440x900.png) | ![The card says "Gato comes back in 6 days." and lists when each choice would bring it back](./home-picked-1440x900.png) |

1. **Meet.** "Try a Spanish word", three step marks in progress blue, then **gato**, "Noun · Masculine" and the pronunciation button (the browser's own voice, no API). "Do you know what it means?" and an outline **Show answer**.
2. **Flip.** gato, **cat** and the grammar. The sombrero picture beside its story: "A cat in a giant sombrero crashes a fancy **gala**. Gala-cat, **gato**!" Then "Did you know it?" and the session's four answers, with when the word would come back: "No, I didn't" in 1 minute, "I think so" in 14 hours, "Yes, I knew it" in 6 days, "Yes, easily" in 2 months.
3. **Picked.** "Gato comes back in 6 days." and "Your answer sets when each word comes back." Under it, all four answers and their times, the picked one in bold. That is the second idea of the app, shown instead of told. **Try it again** goes back to step 1.

- **No amber in the card.** In the app, Show answer and the default answer are amber. Here the hero's "Pick your first course" is the one amber button on the screen, so the card's buttons are outline.
- **No account and no API calls.** The word, story and picture are in the page's own code. The due times are computed in the browser.
- **No keyboard shortcuts.** The session's Enter, Space and 1 to 4 listen on the whole page, so the demo leaves them out. Every button works with Tab and Enter like any other button.
- **No layout shift.** On desktop the card is as tall as its tallest step from the start (526 px at 1440 × 900), so a flip never moves the headline beside it. On a phone the card grows when flipped (381 to 744 px) and pushes the sections below down. That follows a tap, so it doesn't count as layout shift, and nothing above the card moves.

## The pictures

| | Light | Dark |
| --- | --- | --- |
| 1440 × 900 | ![](./home-1440x900.png) ([whole page](./home-1440x900-full.png)) | ![](./home-dark-1440x900.png) |
| 375 × 812 | ![](./home-375x812.png) ([whole page](./home-375x812-full.png), [flipped](./home-flipped-375x812.png)) | ![](./home-dark-375x812.png) |
| 1280 × 800, flipped | ![](./home-flipped-1280x800.png) | |
| Right to left, `?pseudo=rtl` | ![](./home-rtl-1440x900.png) | |

## The layout

- **The black panel** is `bg-hero` with the hero's border, shadow and rounded corners, as the dashboard's `StudyHero` and the sign-up panel. It is as wide as the header (72 rem), 16 px under it, and at least as tall as the screen below the header from 64 rem. In the dark theme it keeps its border and backlight, so it still reads against the dark page.
- **Two columns from 64 rem:** the copy, and the card at 28 rem. Both are centered top to bottom. Below 64 rem, one column, copy first. `Hero` is a page section, so the column switch is a viewport breakpoint; the card's own layout uses a container query (its picture goes above the story when the card is under 22 rem wide).
- **The copy is start-aligned now,** no longer centered, so it reads as one block beside the card. The mark is `BrandMark` on the hero surface (`mark-on-hero`), as on sign-up.
- **The headline** is 56 px on desktop and 44 px on a phone, in `hero-foreground`. "Vocabulary." moves from the old brand blue to amber (`text-cta`).
- **The amber button, its hint and "See how it works"** keep their parts and behavior. The hint and the link take the hero's text colors.
- **The phone header** is unchanged: it still hides its mark while the hero's shows (#251), and its amber button while the hero's is on screen.

## Below the hero

- **"How LingoBlack works"** replaces "The Mnemonic Magic" and its static card, at the same anchor (`#why-mnemonics`), so the header's links and "See how it works" still land on it. Three numbered steps: "Meet a word with a story", "Recall it, then answer", "It comes back on time". Each with one sentence of 12 words or fewer.
- **"Why LingoBlack"** keeps its words for now (question 4), under the floors: descriptions go from 14 to 16 px, titles from link blue to the heading color.
- **The footer** is unchanged in the pictures. Its "Start Learning Free" should be sentence case (question 5).

## Sign out

![The account menu open on the homepage, with Sign out under a separator](./signout-1440x900.png)

The account menu gets **Sign out** under a separator, after Dashboard and View Profile, with the sidebar's icon and its `handleSignOut`: it signs out first, and only forgets the learner once the server has ended the session. On the homepage there is nowhere to leave, so it stays on `/` and the header turns back to Sign in. [On a phone](./signout-375x812.png).

The menu's items are about 32 px tall today. They become 44 px with the floors task.

## Motion (not in the pictures)

CSS and the View Transitions API, no animation library. With `prefers-reduced-motion`, nothing moves and everything shows at once.

- **Hero entrance:** the lede, the button and the card rise 12 px and fade in, one after another, about 60 ms apart and 400 ms each. **The headline does not fade.** It is the page's largest paint, and Chrome counts it only once it is visible, so fading it in would make that paint later. It is drawn at once, as today.
- **Sections ease in** as they scroll into view: 16 px up and a fade, once. With `animation-timeline: view()` where the browser has it, and shown at once where it doesn't, so no section is ever left hidden.
- **The flip:** a View Transition between the steps, so the card turns over (a short `rotateY` on the card). Where the API is missing, the step swaps without motion.
- **The picked state:** the bold row and the check come in with a short fade.

## Checked

- **Nothing scrolls sideways** at 1440, 1280 and 375 px wide, or in right to left.
- **Text:** 16 px for every sentence and all gray text. 14 px only for "Try a Spanish word" and the due times on the buttons, at weight 600, as in the session.
- **Targets:** every button and link in the hero and the card is 44 px tall or more. The answer buttons are 48 px, Show answer 56 px.
- **Right to left:** the columns and the card flip, and the arrow on the amber button points the right way already.

## To build (not in the pictures)

- The demo needs `MnemonicImage` and the outcome labels from `_session`. Shared parts should move to `src/components` (or the labels to a shared `messages` module), not be imported across route folders.
- `?preview=` states for each step of the demo, so the floors, axe and pseudo-localization specs cover them, and `/` added to those specs.
- `layout-shift.spec.ts` and `marketing-hero.spec.ts` stay green, and a check that the headline's largest paint is no later than today.

## Open questions, answered 2026-12-11

Phil approved the mockups as proposed, then answered each question on 2026-12-11.


1. **The headline's case.** "Stop Brute-Forcing Your Vocabulary." is title case and the floors ask for sentence case. Options: (a) keep it, a headline is not a label; (b) "Stop brute-forcing your vocabulary." I recommend (a) for now: any change to it goes through #212 and #214, and the amber "Vocabulary." does the work.
   **Answer:** (a), keep it.
2. **The lede.** Today: "Spaced repetition meets crowdsourced visual memory hooks, so a new word sticks the first time you meet it." It is 18 words, over the 12-word limit, and "crowdsourced" isn't true yet. Proposed: "Short stories make new words stick. Each word comes back right before you would forget it." It also goes through #212 and #214 if they use it.
   **Answer:** the proposed lede.
3. **Which story.** The pictures use the session fixture's story, "A cat in a giant sombrero crashes a fancy gala", because it is the one with a picture (`/mnemonics/gato.svg`). The Spanish Starter course's own story for gato is "The cat has got to sit on your keyboard" and has no picture. I recommend the sombrero story, kept in the demo's own code, so the course file can change without breaking the homepage.
   **Answer:** the sombrero story.
4. **"Why LingoBlack".** Its words claim a "proprietary algorithm", "thousands of community-generated images" and "vetted by native speakers". None is true yet. Options: (a) leave the words, as this issue is about design; (b) rewrite them to what the app does today. I recommend (b) in a follow-up issue, with #212 and #214.
   **Answer:** (b). A live beta launch and its announcement come before community courses or community stories, so the page must not promise them. The fuller version replaces this section, and its claims go with it.
5. **The footer's button** says "Start Learning Free" in title case. I'd make it "Start learning free" with the floors task.
   **Answer:** with the floors task.
6. **The hero's own logo on desktop.** The header already shows the mark. Options: (a) keep the large mark on the panel, as pictured; (b) drop it on desktop and keep it on phones, where the header hides its own. I recommend (a): the panel is the brand's moment, and it costs no first-screen room on desktop.
   **Answer:** (a), keep it.
