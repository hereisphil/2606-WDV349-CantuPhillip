# LingoBlack

> **Memli is now LingoBlack**, with Klopo the blacksmith as its mascot. The research, the decision and the plan are in [`dev/lingoblack/docs/rebranding/`](./docs/rebranding/README.md) (#215). The old `memli` addresses redirect to the new ones.

**LingoBlack** is the language-learning app I am building. It brings back crowd-sourced, association-based study: learners write and share their own mnemonics (images, stories, and jokes) instead of drilling a fixed card deck. A spaced-repetition system (SRS) decides what comes back up and when.

I started this as my Full Sail University Web Development capstone. Research and early prototypes live in [`docs/`](./docs/). The app itself is the monorepo in [`dev/lingoblack/`](./).


---

## Live Application

| Environment | URL |
| --- | --- |
| **Staging** | [lingoblack-staging.thereisphil.workers.dev](https://lingoblack-staging.thereisphil.workers.dev/) |
| **Production** | [lingoblack.com](https://lingoblack.com/) |

> **Note:** Staging asks for a password before it serves the app. Those credentials are Cloudflare secrets, not files in this repo. Production is public.

### Try the beta

Open **Courses** on [production](https://lingoblack.com/courses) to browse Spanish Starter and French Starter, no account needed. To study, pick a course, tap **Start learning**, and create an account. The beta is invite-only, so sign-up asks for an invite code; ask me for one.

In a session you see a word, type what it means, and press Enter. LingoBlack tells a typo apart from a miss, shows a community mnemonic when you need one, and asks how it went in plain words. FSRS decides when each word comes back, and your progress waits on the dashboard.

**Repository:** [github.com/hereisphil/lingoblack](https://github.com/hereisphil/lingoblack)

---

## Documentation

### Planning & Architecture

* **[Project Proposal](./docs/capstone/ProjectProposal.md)** — Application definition, target market, user persona, use cases, problem/solution statements, competition analysis, and feature scope.
* **[Tech Stack](./docs/capstone/TechStack.md)** — Edge-native architecture: React + Vite, TanStack Router/Query, Hono, Cloudflare D1, Drizzle ORM, Backblaze B2, Better Auth, and Bun/Turborepo monorepo tooling.
* **[Changelog](./CHANGELOG.md)** — Weekly progress log and source of truth for major changes to the app (called Memli until 2026-11-28).
* **[Postmortem](./docs/capstone/Postmortem.md)** — The beta: what held up, what was tight, what was cut on purpose, and what's next.

### Release Checks

* **[Beta Release Audit](./docs/capstone/BetaReleaseAudit.md)** — The production build, keyboard and focus, who can open what, every API route, and every quality gate before the beta.
* **[Staging Verification](./docs/capstone/StagingVerification.md)** — The beta loop checked on the deployed staging site, signed in and signed out.

### Design

* **[Wireframes](./docs/designs/wires/wireframe.md)** — Low-fidelity Visily wireframes for the landing page, auth screen, user dashboard, and study session.
* **[Prototype](./docs/designs/prototypes/prototype.md)** — High-fidelity Figma prototype with interactive study session flows (typing test, listening test, answer reveal, session complete).
* **[Style Tile](./docs/designs/style-tile/StyleTile.md)** — Typography, color palette, and UI primitive guidelines derived from the wireframes.

### Research

Weekly research notes covering class assignments and independent study:

* [R1 — Feature Branch Workflow](./docs/capstone/research/R1-Notes.md)
* [R2 — Application Structure & Lo-Fi Wireframing](./docs/capstone/research/R2-Notes.md)
* [R3 — Style, Branding & Visual Identity](./docs/capstone/research/R3-Notes.md)
* [R4 — Design Theory & UX Engineering](./docs/capstone/research/R4-Notes.md)
* [R5 — Production Planning, APIs & Components](./docs/capstone/research/R5-Notes.md)
* [R6 — Preparing for Alpha (Component Mapping & Issue Tracking)](./docs/capstone/research/R6-Notes.md)
* [R7 — Project Clarification & Kick Off](./docs/capstone/research/R7-Notes.md)
* [R8 — Metrics, Analysis & Making the Business Case](./docs/capstone/research/R8-Notes.md)
* [R9 — Innovation, Compliance & Security](./docs/capstone/research/R9-Notes.md)
* [R10 — Beta Release, Staging & Clean Code](./docs/capstone/research/R10-Notes.md)
* [R11 — Analytics: Picking a Tool Without a Cookie Banner](./docs/capstone/research/R11-Notes.md)
* [R12 — SEO: Specific Keywords for a Site Search Engines Can Barely Read](./docs/capstone/research/R12-Notes.md)
* [R13 — Marketing: Getting the Word Out When I'm Not a Marketer](./docs/capstone/research/R13-Notes.md)
* [R14 — AEO: Getting Named by an Answer Engine at $0](./docs/capstone/research/R14-Notes.md)

---

## Repository Structure

```
2606-WDV349-CantuPhillip/
├── docs/                      # Course documentation, research, designs, and changelog
│   ├── ProjectProposal.md     # Product scope, persona, use cases & WDV359 Change Order
│   ├── TechStack.md           # Edge-native stack specification & WDV359 Change Order
│   ├── changelog.md           # Weekly progress log
│   ├── Postmortem.md          # Beta postmortem and what's next
│   ├── designs/               # Wireframes, Figma prototypes, and style tile
│   └── research/              # Weekly R#-Notes.md research files
└── dev/
    └── lingoblack/            # LingoBlack Turborepo + Bun monorepo
        ├── apps/web/          # Vite + React frontend (TanStack Router)
        ├── apps/api/          # Hono API on a Cloudflare Worker, Drizzle + D1
        ├── packages/core/     # Pure domain: Evaluator, FSRS-7 (ts-fsrs), session reducer (#132)
        ├── packages/schemas/  # Shared Zod validation contracts & env schemas
        ├── packages/ui/       # Shared web component library (shadcn/ui + Base UI)
        └── docs/              # Product & architecture decision records (roadmap, UX, i18n)
```

---

## Local Development

The web app lives in [`dev/lingoblack/`](./) — a Turborepo monorepo managed with Bun.

**Prerequisites:** [Bun](https://bun.com/) 1.3+ and Node.js 26 LTS. CI reads the version from [`dev/lingoblack/.nvmrc`](.nvmrc); locally, Vite+ or nvm pick it up from that file or from `engines.node`.

**First run:**

1. Install everything (this also installs the Lefthook git hooks):

   ```bash
   cd dev/lingoblack
   bun install
   ```

2. In `dev/lingoblack/apps/api`, copy the local secrets file and put a random value in it (`openssl rand -base64 32`). It is gitignored:

   ```bash
   cp .dev.vars.example .dev.vars
   ```

3. Still in `apps/api`, create and seed the local D1 database. Run it again after pulling a new migration:

   ```bash
   bun run db:setup
   ```

4. Sign-up is invite-only, locally too. Make yourself a code, and open the link it prints once the apps are running:

   ```bash
   bun run db:create-invites --count 1
   ```

5. From `dev/lingoblack`, start the web app (`http://localhost:5173`) and the API (`:8787`) together:

   ```bash
   bun run dev
   ```

The web app proxies `/api/*` to the API, so the browser only ever talks to `localhost:5173`. The API's [README](./apps/api/README.md) covers secrets, importing courses, and invite codes in detail.

**Checks** (the same ones CI runs):

```bash
bun run typecheck  # Typecheck all workspaces
bun run lint       # Lint all workspaces
bun run test       # Vitest: core, schemas, ui and the API against a local D1
bun run knip       # Check for unused files, exports, and dependencies
bun run build      # Production build
bun run preview    # Serve the production build on http://localhost:4173
```

**GitHub Actions:**

- Pull requests into `dev`, `stage`, and `main` run [verify.yml](./.github/workflows/verify.yml) (`checks`, parallel `axe` + 4-way sharded `e2e` inside the Playwright image that `bun.lock` picks, then a `validate` gate). Staging and production deploys require that same `validate` check before they ship.
- Pushes to the `stage` branch trigger automatic staging deployment via [staging.yml](./.github/workflows/staging.yml).
- Pushes to the `main` branch trigger automatic production deployment via [production.yml](./.github/workflows/production.yml).
- After a pull request merges, [delete-merged-branch.yml](./.github/workflows/delete-merged-branch.yml) deletes the feature branch. Long-lived branches (`main`, `dev`, `stage`, `research`, `changelog`) are left in place.

---

## Branch Strategy

| Branch | Purpose |
| --- | --- |
| `main` | Production-ready; locked to prevent unstable deployments |
| `stage` | Pre-flight staging area for integration verification |
| `dev` | Central sandbox where features are combined and sanity-checked |

Feature work branches off `dev` and merges back through pull requests following the Feature Branch Workflow documented in [R1-Notes](./docs/capstone/research/R1-Notes.md).

---

## Follow along

Work is tracked on the public [project board](https://github.com/users/hereisphil/projects/1/views/1) (titled Capstone on GitHub). The default view is the **Issue Board**: backlog of issues and features, what is ready to pick up, what is in progress, and what is in review. The **Roadmap** view on that same project is the estimated timeline.

The [Changelog](./CHANGELOG.md) is the week-by-week record of what already shipped.

---

## Author

Hi! 👋 I'm **Phillip Cantu**. Feel free to reach out to me on:

- **[X @relentlessphil](https://x.com/relentlessphil)**
- **[LinkedIn](https://linkedin.com/in/phillipcantu)**