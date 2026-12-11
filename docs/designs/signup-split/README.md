# Sign-up redesign: mockups (#293)

**Status:** approved by Phil on 2026-12-11, as proposed: every open question takes the recommended answer (listed at the end). **Built** on 2026-12-11 on branch `293-web-auth-signup_redesign`. Two changes from the pictures: the footer's links under the form are 44 px tall and its line is 16 px, to meet the floors; and from 64 rem to 80 rem the panel's side padding is 2 rem, not 3, so it isn't cramped at 1024 px.

**Issue:** [#293](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/293). **Related:** #107 (Google sign-in and passkeys), #175 (email verification and password reset).

On a desktop screen, sign-up becomes two columns. The start side is the black hero surface: the mark, the course the visitor picked, its first word with its mnemonic, and three short reasons to join. The end side is the form, with an amber "Create account" that is on the first screen. On a phone it stays one column, form first, under a band of the hero's black.

## How these were made

Each picture is the real sign-up page, signed out, in the light theme unless it says dark: the real form, back link, footer and refusal messages, with the course read from the local API (`/signup?redirect=/study/spanish-starter?mode=learn`). A Playwright script moved those parts into the proposed layout in the browser, added the hero side with the app's own tokens (`--hero`, `--hero-chip`, `--cta`), and took the screenshot. So every size and line break is what the browser drew. The dev tools (Previews, TanStack Router) are hidden.

## Before and after

| Today | Proposed |
| --- | --- |
| ![Sign-up today at 1440 × 900: one card, about 450 px wide, centered; "Create account" at the bottom edge](./before-1440x900.png) | ![Sign-up proposed at 1440 × 900: the hero side with the course and its first word, the form beside it](./signup-1440x900.png) |
| ![Sign-up today at 1280 × 800: "Create account" is below the screen](./before-1280x800.png) | ![Sign-up proposed at 1280 × 800: "Create account" on the first screen](./signup-1280x800.png) |
| ![Sign-up today on a phone](./before-375x812.png) | ![Sign-up proposed on a phone: a black band with the mark and the course line, then the form](./signup-375x812.png) |

Measured in the same browser:

| Size | Today: "Create account" | Proposed: "Create account" | Proposed: page height |
| --- | --- | --- | ---: |
| 1440 × 900 | y 807 to 851, 44 px tall | y 675 to 731, 56 px tall | 999 px |
| 1280 × 800 | y 807 to 851, **below the screen** | y 675 to 731 | 999 px |
| 375 × 812 | y 903 to 947 | y 848 to 904 | 1,312 px |

The first field moves up from y 263 to y 151 on desktop, because the mark and the course line move to the hero side.

## The pictures

| | Light | Dark |
| --- | --- | --- |
| 1440 × 900 | ![](./signup-1440x900.png) | ![](./signup-dark-1440x900.png) |
| 375 × 812 | ![](./signup-375x812.png) ([whole page](./signup-375x812-full.png)) | ![](./signup-dark-375x812.png) |

## The layout

- **When:** from a viewport width of 64 rem (1,024 px). `_auth` is a page shell, so it may use a viewport breakpoint. Below that, the phone layout.
- **Two columns, 5 to 7.** At 1440 px the hero panel is 578 px wide and the form side 840 px. At 1280 px, 511 and 747.
- **The hero side** is a panel inset 1 rem from the screen's edge, as tall as the screen less that inset, with the hero's rounded corners, shadow and border (`rounded-2xl`, `--hero-shadow`, `border-hero-border`, as the dashboard's `StudyHero`). It is sticky, so it stays in place while a long form scrolls. The mark sits at its top; the rest is centered in the space below, at most 30 rem wide.
- **The form side** holds the back link, the heading, the form, the privacy line and "Sign in", at most 28 rem wide, centered in its column. When it fits, it is centered from top to bottom too (sign-in); when it doesn't, it starts at the top. The footer links sit under it, in the same column.
- **No card around the form.** The split frames it, so the card's border and shadow go, and so does the mark above the heading (it is on the hero side). The same on phones.
- **The main button is amber** (`variant: "cta"`) at `touch-xl`, 56 px tall, as the issue asks.
- **Phone:** one column. A band of the hero's black at the top, full width with rounded bottom corners: the mark, and "Next, you'll learn your first words in Spanish Starter." Then the back link, the heading and the form. The first field starts at y 280.
- **Right to left:** the columns flip with logical properties, and DOM order stays hero side first. [`?pseudo=rtl`, 1440 × 900](./signup-rtl-1440x900.png).

## The hero side's content

Every line comes from data the page already has, or is new copy:

| Part | Content | Where from |
| --- | --- | --- |
| Mark | `BrandMark`, with the dark theme's lit stone in both themes | New: in the light theme the black stone vanishes on black, so the hero side needs the dark `--mark-*` values (see "To build") |
| Lead | "Next, you'll learn your first words in **Spanish Starter**." The course title in amber | Today's `nextCourse` message, and the course's `title` |
| Chips | "Spanish", "130 words" | The course's `learningLanguage` and `wordCount` |
| First word | "Your first word", **hola**, "hello, hi", and its story: "A friend waves across the street and sings *oh-la*! That's **hola**: hello." | `sampleWords[0]`. **The story is not in the overview today** (question 1) |
| Reasons | "Short stories make new words easy to remember." / "Each word comes back right before you would forget it." / "A few minutes a day, on your phone or computer." | New copy. Each under 12 words, no claims that every word has a story or a picture |

Without a course (question 5): "Learn words with pictures and stories." and the three reasons. [Screenshot](./signup-no-course-1440x900.png).

## Every state in `auth-previews.ts`

The form's parts don't change, so each refusal and field error shows where it does today, in the form column.

| State | Desktop | Picture |
| --- | --- | --- |
| Empty form | "Create account" on the first screen at 1280 × 800 and up | [1280 × 800](./signup-1280x800.png) |
| `invite-invalid` and the other refusals (one message above the button) | Still on the first screen at 1280 × 800: the button ends at y 795 | [1280 × 800](./signup-invite-invalid-1280x800.png) |
| `field-errors` (eight messages) | The button is below the screen (y 903 at 1440 × 900). Focus moves to the first field on submit, as today | [1440 × 900](./signup-field-errors-1440x900.png) |
| `submitting` | As today: fields and button locked | |
| No course (a preview, or the catalog failed) | General lead and reasons | [1440 × 900](./signup-no-course-1440x900.png) |

## Checked

- **Nothing scrolls sideways** in any picture here, in English, `long` or `rtl`.
- **Long labels:** with `?pseudo=long` (about 40% longer text) at 1280 × 800, the hero side wraps but fits, and "Create account" ends at y 841, 41 px below the screen. [Screenshot](./signup-long-1280x800.png)
- **Dark theme:** the panel and the band keep `border-hero-border`, so the black still reads against the dark page.
- **Floors to keep when it is built:** 16 px for every sentence and for gray text, 14 px only for the "Your first word" label and the chips, at weight 600. Targets 44 px and up.

## To build (not in the pictures)

- **The mark on the hero in the light theme.** The light theme's `--mark-facet` is `ink-800` on an `ink-1000` hero, so the stone disappears. The hero side and the band need the dark theme's mark values. The clean way is a small set of tokens for the mark on the hero, with pairings in `tokens.test.ts`.
- **The back link's chevron doesn't flip in right to left.** In the RTL picture it points away from the start. It is `BackLink`'s, not this page's, and it is a one-class fix (`rtl:rotate-180`, as the marketing hero's arrow).
- **The keyword in the story** uses the dark theme's highlight (amber text on a faint amber fill), since the hero is black in both themes.

## Open questions, answered 2026-12-11

Phil approved the mockups as proposed, so each question takes its recommendation.


1. **The first word's story.** `GET /api/catalog/:courseId` sends sample words without stories ("the word and its meanings, no story"). The pictures use hola's first mnemonic from `apps/api/courses/spanish-starter.json`. Options: (a) the overview adds the first sample word's first story, as text only; (b) the hero side shows the word and its meaning, no story. I recommend (a): the story is what LingoBlack does differently, and the course overview page could show it later too. If a course's first word has no story yet, the card shows only the word and meaning.
   **Answer:** (a), the overview sends the first word's first story.
2. **"Create account" on a phone** lands at y 848 to 904 at 375 × 812, 92 px below the first screen (today it is at y 903). `ui-design.mdc` says the main action is on the first screen at 375 px. With five fields and two hints, it can't be without cutting fields. Options: (a) accept it for sign-up, as the issue says ("the form still starts on the first screen"), and note the exception in `ui-design.mdc`; (b) a sticky "Create account" bar at the bottom. I recommend (a): the visitor has to scroll through the fields to fill them in anyway, and a sticky bar would cover the field being typed in once the phone's keyboard is open.
   **Answer:** (a), with the exception written into `ui-design.mdc`.
3. **Sign-in in the same frame.** I recommend yes, so the two pages match and the switch between them doesn't jump. Its hero side shows the general lead and reasons, since a returning learner may already have the course. [Sign-in, 1440 × 900](./signin-1440x900.png). Its heading, "Welcome!", sits next to "Welcome back. Your words are waiting." on the hero side, so one of them should change: I'd make the hero's lead "Your words are waiting." Sign-in's form is short, so it is centered top to bottom.
   **Answer:** the same frame, and the hero's lead is "Your words are waiting."
4. **Amber in the lead.** The course title is amber, the only color on the black panel, and so is the button. It isn't a second button, but it is a second amber thing. I'd keep it: it ties the course to "Create account". The alternative is the title in white, bold.
   **Answer:** amber.
5. **The no-course state is rare.** `requireCourse` sends a visitor without a course to the catalog's welcome, so the general version shows only in previews, or when the catalog fails for a reason other than "not found". Keep it simple, as pictured.
   **Answer:** as pictured.
