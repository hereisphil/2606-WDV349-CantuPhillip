import { AsyncLocalStorage } from "node:async_hooks"

type KeepAlive = (promise: Promise<unknown>) => void

// The request's `waitUntil`, for code that runs deep inside Better Auth.
const scope = new AsyncLocalStorage<KeepAlive>()

/**
 * Runs `work` with `keepAlive` as the request's way to finish things after
 * its answer: `ctx.waitUntil` on Cloudflare, a list a test can wait on.
 */
export function withBackground<T>(keepAlive: KeepAlive, work: () => T): T {
  return scope.run(keepAlive, work)
}

/**
 * Finishes `task` after the answer goes out, so how long it takes never
 * shows in the answer's timing. A failure is logged, never thrown.
 */
export function later(task: Promise<unknown>, label: string): void {
  const logged = task.catch((error: unknown) => {
    console.error(`${label} failed`, error)
  })
  scope.getStore()?.(logged)
}
