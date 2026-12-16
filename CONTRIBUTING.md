# LingoBlack — community mnemonic language learning (monorepo)

Vite + React web app (`apps/web`), Hono API on Cloudflare Workers (`apps/api`), pure TypeScript domain package (`packages/core` — answer checking, FSRS-7 scheduling via `ts-fsrs`, and the study-session reducer), shared Zod schemas (`packages/schemas`), and shared web UI (`packages/ui`), managed with Turborepo + Bun.

Until 2026-11-28 the product was called Memli ([`docs/rebranding/`](./docs/rebranding/README.md), #215). Production is https://lingoblack.com since 2026-11-29. Product and architecture decisions live in [`docs/`](./docs/README.md) — start with the [roadmap](./docs/roadmap.md).

## Setup

```bash
cd dev/lingoblack
bun install
```

`bun install` runs `lefthook install` via the `prepare` script so Git hooks are registered at the **repository root** (Git hooks are always repo-scoped).

## Scripts

| Script | Purpose |
|--------|---------|
| `bun run dev` | Start web (`:5173`) and API (`:8787`) with Turbo. Web proxies `/api/*` to the API ([`apps/api/README.md`](./apps/api/README.md)). First run `bun run db:setup` in `apps/api` for the local D1 database. The web app answers on this computer only |
| `bun run dev:lan` in `apps/web` | The web app open to your network, for trying it on a phone on the same Wi-Fi. Anyone on that network can reach it, so use it on a network you trust |
| `bun run lint` | ESLint via Turbo |
| `bun run format` / `format:check` | Prettier write / check |
| `bun run typecheck` | TypeScript via Turbo |
| `bun run test` | Turbo tests (today: `@workspace/eslint-config`; Vitest returns with `@workspace/core` in MS 3) |
| `bun run knip` | Unused deps, exports, and files |
| `bun run build` | Production build |
| `bun run deps:update` | Move every dependency to the newest release its range allows (lockfile and Worker types only). Runs weekly as a PR; see [docs/dependencies.md](./docs/dependencies.md) |
| `bun run cf-typegen` | Regenerate both `worker-configuration.d.ts` files with `wrangler types` after editing a `wrangler.jsonc` or upgrading wrangler |

## Git hooks (Lefthook)

Config lives at the **repository root** ([`lefthook.yml`](../../lefthook.yml)) because Git hooks are always repo-scoped; commands are limited to `dev/lingoblack/` (and ESLint runs from `apps/web`, `apps/api`, `packages/ui` and `packages/core` so each flat config resolves).

| Hook | What runs |
|------|-----------|
| **pre-commit** | Prettier + ESLint on **staged** LingoBlack files (parallel, auto-fix + re-stage) |
| **pre-push** | `bun run typecheck` in `dev/lingoblack` |

### Skip hooks (intentionally)

```bash
# Skip Lefthook for one command
LEFTHOOK=0 git commit -m "..."
LEFTHOOK=0 git push

# Or Git's bypass (skips all hooks, including Lefthook)
git commit --no-verify
git push --no-verify
```

Prefer `LEFTHOOK=0` when you only need to skip LingoBlack quality gates. Re-install hooks after clone if needed:

```bash
cd dev/lingoblack && bun run lefthook install
```

## Knip (unused code / deps)

```bash
cd dev/lingoblack
bun run knip
```

Config: [`knip.json`](./knip.json). Treat a clean Knip run as the bar before wiring it into pre-push/CI. `useTheme` is ignored as intentional ThemeProvider API until a UI control consumes it. Shared Zod schemas live in `@workspace/schemas` (#83), not in `@workspace/ui`.

## Tests

```bash
cd dev/lingoblack
bun run test
```

[`packages/core`](./packages/core) covers its domain logic and session reducer with Vitest (#132). [`apps/api`](./apps/api) tests its routes with Vitest and Hono's `app.request()`, with no server running, and checks that `@workspace/schemas` and `@workspace/core` agree. [`packages/schemas`](./packages/schemas) tests its validation rules (#106). We intentionally skip marketing UI and route components.

## Adding shadcn/ui components

With the shadcn CLI pinned in `packages/ui` (a dev dependency), never `bunx shadcn@latest`, which runs whatever was published that day (#183):

```bash
cd packages/ui && bun run shadcn add button -c ../../apps/web
```

Components land in `packages/ui/src/components`. Import with:

```tsx
import { Button } from "@workspace/ui/components/button"
```
