# Research Notes

A running log of weekly research for the Project & Portfolio courses: IV (R1 to R6) and V (R7 to R15). Each file covers the main assignment topic plus any personal deep-dives that came up along the way.

---

## [R1 — Feature Branch Workflow](R1-Notes.md)

**Due:** Jun 7, 2026

The big idea here is keeping production safe by never committing directly to `main`. The workflow is: Feature Branch → Dev → Stage → Main, with PRs at each step and branch cleanup once things merge.

Also went down a rabbit hole on NPM supply chain attacks and figured out how to set a **minimum release age** in Bun via `bunfig.toml`.

---

## [R2 — Application Structure & Lo-Fi Wireframing](R2-Notes.md)

**Due:** Jun 14, 2026

Wireframes are blueprints, not mockups. The whole point is to nail down layout, content hierarchy, and user flows *before* touching colors or fonts. The "greybox" philosophy keeps stakeholders focused on structure instead of getting distracted by branding decisions.

Key takeaway: start with a user goal, write the map to get there, then wireframe the screen states.

---

## [R3 — Style, Branding & Visual Identity](R3-Notes.md)

**Due:** Jun 14, 2026

Covers Style Tiles as the missing link between wireframes and full mockups, basically a guide for typography, color palettes, and UI primitives. Color isn't just decoration, it's psychology. Textures can add depth but need to stay subtle so they don't become noise.

This research lines up nicely with my choice of using Tailwind + `shadcn/ui` since the component-driven approach mirrors the Style Tile system.

---

## [R4 — Design Theory & UX Engineering](R4-Notes.md)

**Due:** Jun 21, 2026

Digs into the "why" behind interface decisions. Miller's Law, Fitts's Law, accessible modal patterns, and why dark patterns like confirmshaming are a bad idea for an educational app. Also covers WCAG white space guidelines and how they reduce visual fatigue during heavy study sessions.

The Laws of UX site and the Atomic A11y modal guide were the standout resources here.

---

## [R5 — Production Planning, APIs & Components](R5-Notes.md)

**Due:** Jun 21, 2026

Focuses on translating designs into an actual coding workflow: clean REST API design (plural nouns, proper HTTP methods, standard status codes), using GitHub Issues as a real project plan instead of just a to-do list, and breaking the UI down using Atomic Design principles.

The React "Thinking in React" docs + the GitHub Issues quickstart made it click how to map UI components directly to issues in the repo.

---

## [R6 — Preparing for Alpha (Component Mapping & Issue Tracking)](R6-Notes.md)

**Due:** Jun 28, 2026

Used "Thinking in React" to break the Figma screens into shadcn/ui pieces before writing any TSX. The personal research went deep on tooling: Turborepo workspaces and caching, ESLint's flat config (and its plugin scoping gotchas), and git hooks. I researched Husky here, but ended up going with Lefthook.

---

## [R7 — Project Clarification & Kick Off](R7-Notes.md)

**Due:** Nov 2, 2026

Y Combinator's startup mistakes and the Envy Labs kickoff questions, checked against Memli. The Kick Off section is the agreement with myself: what I'm building this month, what I'm not, and what "done" means for me. Plus a 30-second pitch.

---

## [R8 — Metrics, Analysis & Making the Business Case](R8-Notes.md)

**Due:** Nov 9, 2026

An honest pitch while everything still ran on a prototype user. Which learning metrics actually prove the idea (mnemonic retention lift, review velocity), two A/B tests worth running, and QA use cases for the study loop.

---

## [R9 — Innovation, Compliance & Security](R9-Notes.md)

**Due:** Nov 16, 2026

What's actually new about Memli, then the OWASP Top 10 and the EFF against the real API: what was already safe, what wasn't, and the issues filed for it. The personal research is the supply chain habits already in the repo (release cooldown, frozen lockfile, no install scripts, least-privilege Actions).

---

## [R10 — Beta Release, Staging & Clean Code](R10-Notes.md)

**Due:** Nov 23, 2026

Checking the sunny and rainy paths, the four screen states (default, loading, blank, error), comments and CSS organization, and linters. Most of it is how Memli really ships: branches, protection, PRs, issue tasks, board sync, staging, production, and the squash merge that made the beta release conflict.

---

## [R11 — Analytics: Picking a Tool Without a Cookie Banner](R11-Notes.md)

**Due:** Nov 30, 2026

What Memli needs to measure now that the beta is live, the analytics tools out there, and why Google Analytics isn't the pick. Plausible was the best fit and PostHog (free, in cookieless mode) is the one I can start with at $0. The personal research is what actually makes a cookie banner required, and how a tool counts visitors without one.

---

## [R12 — SEO: Specific Keywords for a Site Search Engines Can Barely Read](R12-Notes.md)

**Due:** Nov 29, 2026

How I picked 14 specific keywords with free tools (autocomplete on Google, Bing and DuckDuckGo), the titles and descriptions for every public page, why Memli won't have a keywords meta tag, and why Bing matters more than its share suggests. The personal research is what a crawler actually gets from a single-page app: on Memli, the same 4,249 bytes for every address, `robots.txt` included.

---

## [R13 — Marketing: Getting the Word Out When I'm Not a Marketer](R13-Notes.md)

**Due:** Nov 29, 2026

Who Memli is for (learners first, developers and employers second), why the plan leans on X and LinkedIn even though Pew's numbers put them at the bottom, Reddit in a small dose, and the offline ideas: mnemonic cards with a QR code, meetups, class packs and a free Anki deck. The personal research is hiring a marketer on Upwork or Fiverr: the real fees, what the FTC says you can't buy, and why I'd hire for advice and keep the posting myself.

---

## [R14 — AEO: Getting Named by an Answer Engine at $0](R14-Notes.md)

**Due:** Not assigned. Extra research, Nov 28, 2026

What Answer Engine Optimization adds to the SEO plan (other engines' crawlers, what the rest of the web says, and answers that can be wrong), a vendor's 63-line checklist cut down to what survives at $0, the 20 questions I'll ask five AI assistants by hand each month, and why Cloudflare's new Search for Agents is on the free plan but still waits for a domain. The personal research is what an AI agent gets from Memli today: ten crawlers, one empty page, and the three kinds of bot that follow different rules.

---

## [R15 — Rendering: Real HTML for Every Public Page, in Every Language](R15-Notes.md)

**Due:** Not assigned. Extra research, Dec 11, 2026

The research for #178: which pages arrive as real HTML and what builds them, decided as if LingoBlack were popular worldwide in several languages. Four tools compared on Cloudflare Workers, the six rules a multilingual site has to follow, and why I'm staying in React through TanStack Start with static pages instead of adding an Astro app, with Astro as the named fallback. The personal research is checking Gemini's architecture advice line by line: seven claims, all seven correct, and still not the right plan.
