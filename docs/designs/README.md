# Designs

Structure and design work for LingoBlack, and a log of how the design changed.

## What is here

| Folder or file | What it holds |
| --- | --- |
| [identity/](./identity/README.md) | The black diamond mark, the wordmark, the favicon, the app icon, the link-preview image, the palette, and [Klopo's character brief](./identity/klopo.md) |
| [REDESIGN.md](./REDESIGN.md) | The dashboard redesign: the plan, the layout rules and the color tokens (#151). [redesign-research/](./redesign-research/README.md) is the evidence behind it, and [PROMPT.md](./PROMPT.md) is how it was asked for |
| [dashboards/](./dashboards/README.md) | The five example dashboards people voted on, and the first plan that came from them |
| [homepage/](./homepage/README.md) | Mockups for the homepage redesign (#292), with the [fuller version](./homepage/fuller/README.md) that was built. Live |
| [signup-split/](./signup-split/README.md) | Mockups for the sign-up redesign (#293). Live |
| [wide-session/](./wide-session/README.md) | Mockups for the wide desktop study session (#291). Live |
| [wires/](./wires/wireframe.md) | The first low-fidelity wireframes, from Visily |
| [prototypes/](./prototypes/prototype.md) | The high-fidelity Figma prototype |
| [style-tile/](./style-tile/StyleTile.md) | The first style tile: typography, color and UI primitives |

The wireframes, the prototype and the style tile were drawn while the product was called StickyMem, Mnemno and then Memli. They keep the name they were drawn under.

The log below is dated, and kept as written. An entry that says "waiting for approval" was true that day.

## Log ...🚀

Date: 2026-11-28
Update: The product is being renamed LingoBlack (#215), and it has an identity: a black diamond mark, a two-weight wordmark, a favicon, an app icon and a link-preview image, and a near-black palette in place of navy. Klopo, the blacksmith mascot, has a character brief and no art yet. Everything is in [identity/](./identity/README.md). [REDESIGN.md](./REDESIGN.md) still describes the dashboard's layout and rules; where it says navy, the surface is now black.

Date: 2026-12-10
Update: Mockups for the wide desktop study session (#291), at 1280 × 800, 1440 × 900 and 1920 × 1080 in focus mode: the new word and its mnemonic side by side, and the four outcome buttons in one row. Drawn from the real app's components, with measurements and the open questions, in [wide-session/](./wide-session/README.md). Waiting for approval before any code changes.

Date: 2026-12-10
Update: Mockups for the sign-up redesign (#293), at 1280 × 800, 1440 × 900 and 375 × 812, light and dark: on desktop the black hero side (the course, its first word and story, three reasons) beside the form, with an amber "Create account" on the first screen; on phones a black band above the form. Drawn from the real page, with measurements, every preview state and five open questions, in [signup-split/](./signup-split/README.md). Approved on 2026-12-11 as proposed.

Date: 2026-12-11
Update: Mockups for the homepage redesign (#292), at 1440 × 900, 1280 × 800 and 375 × 812, light and dark: a black hero panel with the headline and its amber button beside a demo card that works. The visitor meets "gato", flips it, reads its story and says how well they knew it, with the real due times. Below it, three steps in place of the static card, and Sign out in the account menu. Drawn from the real page and the study session's own parts, with measurements, the motion plan and six open questions, in [homepage/](./homepage/README.md). Waiting for approval before any code changes.

Date: 2026-12-11
Update: The homepage mockups (#292) were approved as proposed. Phil then asked for a fuller page, following the structure of his own Hgraph redesign. The fuller version keeps the approved hero and demo card and adds eight sections: a stats strip, numbered steps, four ways to practice, a memory story as the quote, learn and review side by side, a black band on short study sessions, a FAQ and a large closing band. Every number is counted from the course files, with no testimonials. In [homepage/fuller/](./homepage/fuller/README.md), waiting for approval, with six open questions.

Date: 2026-12-11
Update: The fuller homepage (#292) was approved with Phil's answers and is built on its branch, not merged yet. It follows [homepage/fuller/](./homepage/fuller/README.md), whose "Built" section lists the four places the code differs from the pictures. The page now meets the learner floors, and `ui-design.mdc` lists it.

Date: 2026-12-16
Update: The three December designs are all live on lingoblack.com: the wide study session (#291), the sign-up page (#293) and the fuller homepage (#292). Still open: Klopo's first art (#225).
