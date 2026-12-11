# Wide study session: mockups (#291)

**Status:** approved by Phil on 2026-12-10, with two changes: the meet dock stays centered, and the word card's move on reveal is animated. The answers to the open questions are at the end. The pictures show the layout as first proposed. **Built** on 2026-12-10 on branch `223-291-web-memli_cleanup_wide_study`. One change from the pictures: beside its answer the word card has no minimum height, so a typed answer's verdict still fits at 1280 × 800.

**Issue:** [#291](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/291). **Related:** #290 (focus mode).

On a desktop screen, a study session should use the width it has. Meeting a new word shows the word, its meaning, its example and its mnemonic on one screen, side by side, with no scrolling. After a reveal, the answer, its mnemonic and the outcome buttons share one screen too.

## How these were made

Each picture is the real app: a dev `?preview=` state of the session, dark theme, with its real components and text. A Playwright script moved those components into the proposed layout in the browser and took the screenshot. So every size and line break here is what the browser actually drew, not a drawing. No app code changed.

## Before and after, 1440 × 900

| Today | Proposed |
| --- | --- |
| ![Meeting "gato" today: only the word fits above the dock](./before-meet-1440x900.png) | ![Meeting "gato" proposed: word, meaning, example and mnemonic on one screen](./meet-1440x900.png) |
| ![After a reveal today: the four outcome buttons take 219 px, the mnemonic is below the fold](./before-revealed-1440x900.png) | ![After a reveal proposed: answer, mnemonic and one row of outcome buttons](./revealed-1440x900.png) |

Measured in the same browser:

| State and size | Today: page height | Proposed: page height | Proposed: content ends, dock starts |
| --- | ---: | ---: | --- |
| Meet, 1440 × 900 | 1,074 px, scrolls 174 | 900 px, no scroll | y 735, dock at 811 |
| Reveal, 1440 × 900 | 1,205 px, scrolls 305 | 900 px, no scroll | y 728, dock at 797 |
| Meet, 1280 × 800 | | 800 px, no scroll | y 665, dock at 711 |
| Reveal, 1280 × 800 | | 800 px, no scroll | y 658, dock at 697 |
| Meet, 1920 × 1080, focus mode | | 1,080 px, no scroll | y 837, dock at 991 |
| Reveal, 1920 × 1080, focus mode | | 1,080 px, no scroll | y 830, dock at 977 |

Today the mnemonic on the meet screen ends at y 921, past the bottom of a 900 px window. The dock covers everything from y 811.

## The three sizes

| | Meet a new word | After a reveal |
| --- | --- | --- |
| 1280 × 800 | ![](./meet-1280x800.png) | ![](./revealed-1280x800.png) |
| 1440 × 900 | ![](./meet-1440x900.png) | ![](./revealed-1440x900.png) |
| 1920 × 1080, focus mode (#290) | ![](./meet-1920x1080-focus.png) | ![](./revealed-1920x1080-focus.png) |

Focus mode is simulated: Feedback and Theme are gone from the header and a "Leave focus" control stands in for #290's.

Checked in real full screen once #290 was built (2026-12-11, Firefox on a 1920 × 1080 screen): the 1920 × 1080 rows above hold to the pixel. Meeting a word ends at y 837 with the dock at 991, and a reveal at y 830 with the dock at 977. Nothing scrolls, and on reveal the word card slides from the centered column to the start one as the mnemonic fades in.

## The layout

- **When:** from a content width of 64 rem (1,024 px). Below that, today's single column, unchanged. [Phone, 375 × 812](./meet-375x812.png).
- **Width:** at most 72 rem (1,152 px), centered. At 1440 px that is 80% of the screen, where today it is 40%.
- **Two equal columns, 1.5 rem apart.** The start side holds the word card, then the verdict (after typing), then meaning and example side by side. The end side holds the mnemonic.
- **Both columns end on the same line.** The word card takes the start column's spare height, so its word sits in the middle of a taller card.
- **The mnemonic's picture keeps its 4:3 shape** and is as tall as `min(24rem, 40svh)`, centered in the column. It shrinks on short screens instead of being cropped. Story and byline sit under it.
- **Spare height goes above and below the grid,** not all under it, so on a tall screen the session sits in the middle between header and dock.
- **The outcome dock is one row:** "Did you know it?" at the start, then the four choices, each a quarter of the row. Today they are two by two. Its height drops from 219 px to about 100 px.
- **The meet dock** stays centered, as today (approved change: the pictures show it at the end).
- **Long text steps down a size** in the two-column state: a term over 24 characters at 2.5 rem, a meaning over 20 characters at 1.5 rem.
- **Right to left:** the columns flip with logical properties, and DOM order stays word first, then mnemonic. [`?pseudo=rtl`, 1440 × 900](./meet-rtl-1440x900.png).

## Every state

A prompt before the reveal never shows the mnemonic: it would give the answer away.

| State | Desktop layout |
| --- | --- |
| Meet a new word | Two columns |
| Typed answer, production, listening, picture: **before** the reveal | One column, centered, as today. [Typed answer](./prompt-1440x900.png) |
| The same cards **after** the reveal or a flip | Two columns |
| Verdict and answer breakdown | Start column, under the word card. [Wrong answer](./wrong-1440x900.png) |
| No mnemonic yet | Two columns; the end column holds the "coming soon" placeholder. [Long phrase, no mnemonic](./long-revealed-1280x800.png) |
| Outcome buttons | Dock, one row of four |
| Summary, daily-limit screen | One column, centered, as today. They are short lists and read best narrow |
| Load error, empty course | One column, as today |

## Checked

- **Long labels:** with `?pseudo=long` (about 40% longer text), the four outcome buttons still fit in one row at 1280 × 800, each on two lines. Nothing scrolls sideways. [Screenshot](./revealed-pseudo-long-1280x800.png)
- **Nothing scrolls sideways** at any size above, in English, `long` or `rtl`.
- **The main action is always on the first screen:** the dock is sticky, so Next or the outcome buttons never leave the screen.

## Open questions, answered 2026-12-10

1. **The word card moves on reveal.** Before the reveal the card is centered in one column; after it, it moves to the start column. The alternative keeps it in the start column from the start, with an empty end column until the reveal. I recommend the move: the prompt is one task and reads best centered, the reveal already animates, and a shift right after a click doesn't count as layout shift.
   **Answer:** keep the move, and animate it: the card slides to its new place. Phil judges it once it's built.
2. **1920 × 1080:** the grid stays 72 rem wide, so the session sits centered with wide margins. A wider cap (80 rem) and a bigger word on full-screen sizes is possible. I'd keep 72 rem: the story's lines are already about 60 characters long.
   **Answer:** 72 rem.
3. **A long phrase at 1280 × 800** still scrolls 108 px after a reveal ([screenshot](./long-revealed-1280x800.png)): the phrase, the verdict and a four-line meaning don't fit in 596 px. Today the same card scrolls 631 px. The dock stays in place, so the outcome buttons stay on screen. I'd accept it for phrases.
   **Answer:** accepted.
4. **The outcome dock with long labels:** if a translation ever needs it, "Did you know it?" moves above the row and the four buttons stay in one row. Two by two stays for screens under 64 rem.
   **Answer:** agreed.
