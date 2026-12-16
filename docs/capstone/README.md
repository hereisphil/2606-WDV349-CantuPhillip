# The capstone record

LingoBlack began as my Web Development capstone at Full Sail University, across Project & Portfolio IV (WDV349, June 2026) and Project & Portfolio V (WDV359, November and December 2026). This folder is the course material from those months: the project plan, the change orders, the research, the release checks and the weekly deliverables.

**These documents are a dated record, and they are kept as written.**

- They keep the product name of their day: StickyMem and Mnemno at first, then Memli, and LingoBlack from 2026-11-28 (#215). The rename is documented in [`docs/rebranding/`](../rebranding/README.md).
- They keep the folder names of their day too. Until 2026-12-15 the app sat in `dev/lingoblack/` (before that `dev/memli/`), these documents sat in `docs/` at the root, and the repository was named `2606-WDV349-CantuPhillip` (#336). Links were updated when things moved, so every link here works. A path written in a sentence may be the old one.

For how LingoBlack works today, read [`docs/`](../README.md), not this folder. The final week's two deliverables are living documents, so they are there too: the [maintenance plan](../maintenance-plan.md) and the [installation plan](../installation-plan.md).

## The plan and its change orders

| Document | What it is |
| --- | --- |
| [ProjectProposal.md](./ProjectProposal.md) | The application definition, target market, persona, use cases, problem and solution, competition and feature scope. Its **Change Order** section is the one agreed for WDV359 |
| [TechStack.md](./TechStack.md) | The stack: React and Vite, TanStack Router and Query, Hono, Cloudflare D1, Drizzle, Better Auth, Bun and Turborepo. It has its own **Change Order** section |
| [Postmortem.md](./Postmortem.md) | The beta: what held up, what was tight, what was cut on purpose, and what is next |

## Release checks

| Document | What it is |
| --- | --- |
| [BetaReleaseAudit.md](./BetaReleaseAudit.md) | Before the beta (#113): the production build, keyboard and focus, who can open what, every API route, and every quality gate |
| [StagingVerification.md](./StagingVerification.md) | The beta loop checked on the deployed staging site (#114), signed in and signed out |

## Weekly deliverables

Each is a PDF, built from the HTML beside it by that folder's `build.sh`, with headless Chrome.

| Document | Source |
| --- | --- |
| [Marketing, SEO and Analytics Plan](./marketing-plan/CantuPhillip-Marketing-SEO-Analytics-Plan.pdf), with the status update (#211 to #215). Week 5 | [`marketing-plan/`](./marketing-plan/MarketingSEOAnalyticsPlan.html) |
| [Release summary](./release-summary/CantuPhillip-LingoBlack-Release-Summary.pdf): one page on what reached `main` from November 30 to December 3 | [`release-summary/`](./release-summary/ReleaseSummary.html) |
| [Launch announcement](./launch-announcement/CantuPhillip-LingoBlack-Launch-Announcement.pdf): the email to the beta waitlist, a Reddit post and a press release for the launch on 2026-12-14, then the week's progress update. Week 6 | [`launch-announcement/`](./launch-announcement/LaunchAnnouncement.html) |

## Research

Weekly research notes, the assigned topic plus whatever I went looking for. [research/README.md](./research/README.md) summarizes each one.

- [R1: Feature Branch Workflow](./research/R1-Notes.md)
- [R2: Application Structure and Lo-Fi Wireframing](./research/R2-Notes.md)
- [R3: Style, Branding and Visual Identity](./research/R3-Notes.md)
- [R4: Design Theory and UX Engineering](./research/R4-Notes.md)
- [R5: Production Planning, APIs and Components](./research/R5-Notes.md)
- [R6: Preparing for Alpha (Component Mapping and Issue Tracking)](./research/R6-Notes.md)
- [R7: Project Clarification and Kick Off](./research/R7-Notes.md)
- [R8: Metrics, Analysis and Making the Business Case](./research/R8-Notes.md)
- [R9: Innovation, Compliance and Security](./research/R9-Notes.md)
- [R10: Beta Release, Staging and Clean Code](./research/R10-Notes.md)
- [R11: Analytics: Picking a Tool Without a Cookie Banner](./research/R11-Notes.md)
- [R12: SEO: Specific Keywords for a Site Search Engines Can Barely Read](./research/R12-Notes.md)
- [R13: Marketing: Getting the Word Out When I'm Not a Marketer](./research/R13-Notes.md)
- [R14: AEO: Getting Named by an Answer Engine at $0](./research/R14-Notes.md)
- [R15: Rendering: Real HTML for Every Public Page, in Every Language](./research/R15-Notes.md)

## Elsewhere in the repository

- **Designs:** the wireframes, the Figma prototype, the style tile and every later mockup are in [`docs/designs/`](../designs/README.md).
- **The weekly log:** [CHANGELOG.md](../../CHANGELOG.md), at the repository root.
- **The work itself:** the [project board](https://github.com/users/hereisphil/projects/1/views/1), with every issue and milestone.
