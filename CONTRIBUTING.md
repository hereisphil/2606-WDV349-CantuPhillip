# Contributing to LingoBlack

How work gets done here: the branches, the commit messages, the checks and the deploys. To get the app running first, follow [Getting started](./README.md#getting-started) in the README.

The same conventions are written as rules for the AI agents in [`.cursor/rules/`](./.cursor/rules/), which Cursor and Claude Code both read. When this page and a rule disagree, the rule is the one that is enforced day to day, so fix this page.

## Before a large change

Read the page in [`docs/`](./docs/README.md) for the area you are about to touch, and the matching phase of the [roadmap](./docs/roadmap.md). Those pages say why things are the way they are, and what was tried and rejected.

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Production. Takes only pull requests from `stage` |
| `stage` | The rehearsal before production. Takes only pull requests from `dev` |
| `dev` | Where features are combined and checked |

1. Pull `dev`, then branch from it: `git checkout -b {issue#}-{type}-{slug}`, for example `78-dx-shared_eslint_rules` or `44-web-auth-signin_page`. The type is a short area tag, and the slug is a snake_case summary.
2. Open a pull request into `dev`.
3. Promotion is two more pull requests: `dev` into `stage`, then `stage` into `main`. Both use merge commits, never squash, so the three branches keep the same history.

A change that touches only documentation (Markdown and rule files, with no code, config or workflows) can be committed straight to `dev`.

## Commits

Lead with a bracketed area tag, then say what changed and why:

```
[web:auth] The sign-in form keeps the email after a wrong password.

Refs #108
```

Common tags are `[DX]`, `[web]`, `[web:marketing]`, `[web:auth]`, `[ui]`, `[DEPLOY]`, `[STAGING]` and `[BRANDING]`. The full list and the examples are in [`commit-messages.mdc`](./.cursor/rules/commit-messages.mdc).

`stage` and `main` accept only signed commits, so sign yours (`git config commit.gpgsign true`). An unsigned commit on `dev` blocks the next promotion.

## Issues and pull requests

- Link the issue with `Refs #N` in the commit or the pull request. Never `Closes` or `Fixes` on a pull request into `dev`: GitHub would close the issue when it reaches `main` and skip the review on staging.
- An issue stays open while it moves across the [project board](https://github.com/users/hereisphil/projects/1/views/1). [project-board-sync.yml](./.github/workflows/project-board-sync.yml) moves the card: In progress when the pull request opens, Review when it merges into `dev`, Staging when `dev` merges into `stage` (the issue closes here, if every task box is checked), and Done when `stage` merges into `main`.
- When a commit finishes a task on an issue, check that box in the issue.
- A pull request body has a Summary, a Test plan and the `Refs` line. The [template](./.github/PULL_REQUEST_TEMPLATE.md) has the shape.

## Scripts

Run these at the repository root.

| Script | What it does |
| --- | --- |
| `bun run dev` | Starts the web app (`:5173`) and the API (`:8787`) with Turbo. The web app proxies `/api/*` to the API ([`apps/api/README.md`](./apps/api/README.md)), and answers on this computer only |
| `bun run dev:lan` in `apps/web` | Opens the web app to your network, for trying it on a phone on the same Wi-Fi. Anyone on that network can reach it, so use a network you trust |
| `bun run lint` | ESLint in every workspace |
| `bun run format` / `format:check` | Prettier, write or check |
| `bun run typecheck` | TypeScript in every workspace |
| `bun run typecheck:worker` | TypeScript for the gate Worker in `src/`, which is not a workspace |
| `bun run test` | Vitest in every workspace, then the gate Worker's tests |
| `bun run knip` | Unused dependencies, exports and files |
| `bun run build` | The production build |
| `bun run preview:web` | Serves the production build of the web app |
| `bun run deps:update` | Moves every dependency to the newest release its range allows (the lockfile and the Worker types only). It also runs weekly and opens a pull request ([docs/dependencies.md](./docs/dependencies.md)) |
| `bun run deps:audit` | Fails on a high or critical advisory in a package the web app or the API ships |
| `bun run cf-typegen` | Regenerates both `worker-configuration.d.ts` files with `wrangler types`. Run it after editing a `wrangler.jsonc` or upgrading Wrangler, and commit the result |
| `bun run headers:write` | Rewrites `apps/web/public/_headers` from `src/security-headers.ts`, after a security header changes |
| `bun run check:workflows` | Checks that no GitHub Actions job that can write also runs package code |

In `apps/web`, `bun run test:a11y` runs the accessibility pass and `bun run test:e2e` runs the browser tests, both with Playwright. In `apps/api`, the `db:*` scripts create, migrate and seed the local database and import courses.

## Git hooks

[`lefthook.yml`](./lefthook.yml) defines them, and `bun install` installs them.

| Hook | What runs |
| --- | --- |
| **pre-commit** | ESLint with `--fix` on the staged files of `apps/web`, `apps/api`, `packages/ui` and `packages/core`, each from its own workspace so its config resolves. Then Prettier on the staged files. Fixes are staged again |
| **pre-push** | `typecheck`, `typecheck:worker`, `lint`, `knip` and `test`, in parallel |

To skip them on purpose for one command:

```bash
LEFTHOOK=0 git commit -m "..."
```

To install them again after a fresh clone:

```bash
bun run lefthook install
```

## Checks in CI

Every pull request into `dev`, `stage` or `main` runs [verify.yml](./.github/workflows/verify.yml). Its jobs are `checks` (format, the workflow check, stale Worker types, typecheck, lint, tests, migrations that match the schema, knip, advisories, the build and a dry-run deploy of all four Workers), `axe`, and `e2e` in four shards. The last job, `validate`, passes only when all of them did, and it is the one check the protected branches require.

Other workflows:

| Workflow | When | What |
| --- | --- | --- |
| [staging.yml](./.github/workflows/staging.yml) | A push to `stage` | Migrates the staging database, deploys the API, then the gate Worker with the web app |
| [production.yml](./.github/workflows/production.yml) | A push to `main` | The same, for production |
| [dependency-update.yml](./.github/workflows/dependency-update.yml) | Mondays, 13:00 UTC | Opens or refreshes one pull request with in-range dependency updates |
| [project-board-sync.yml](./.github/workflows/project-board-sync.yml) | A pull request opens or closes | Moves cards on the board and closes finished issues |
| [milestone-auto-close.yml](./.github/workflows/milestone-auto-close.yml) | An issue closes | Closes a milestone once it is empty |
| [delete-merged-branch.yml](./.github/workflows/delete-merged-branch.yml) | A pull request merges | Deletes the feature branch |

A deploy is skipped when the pushed commit's message contains `[skip deploy]`, and when the push changes only `docs/`, Markdown at the root, `.cursor/` or `.claude/`.

## Tests

[`packages/core`](./packages/core) covers the domain logic and the session reducer. [`apps/api`](./apps/api) tests its routes with Hono's `app.request()` against a local D1, with no server running, and checks that `@workspace/schemas` and `@workspace/core` agree. [`packages/schemas`](./packages/schemas) tests its validation rules, and [`packages/ui`](./packages/ui) tests the color tokens against the contrast floors. The gate Worker's tests are in [`src/`](./src). Marketing pages and route components are covered by the browser tests, not unit tests.

## Adding a shadcn/ui component

Use the shadcn CLI pinned in `packages/ui`, never `bunx shadcn@latest`, which runs whatever was published that day:

```bash
cd packages/ui && bun run shadcn add button -c ../../apps/web
```

Components land in `packages/ui/src/components`, and are imported like this:

```tsx
import { Button } from "@workspace/ui/components/button"
```

[`shadcn-components.mdc`](./.cursor/rules/shadcn-components.mdc) has the rest: what to check after adding one, and what to keep out.

## Dependencies

`bunfig.toml` saves exact versions and refuses any release younger than three days. Majors and exact pins move by hand, each with a reason. [docs/dependencies.md](./docs/dependencies.md) explains the weekly update, the holds and how the GitHub Actions are pinned.

## Security

Report a vulnerability privately, as [SECURITY.md](./SECURITY.md) says, not in a public issue.
