/**
 * `Bindings` is the global `Env` that `wrangler types` writes from
 * wrangler.jsonc. `Variables` is what middleware hands the routes.
 */
export type AppEnv = {
  Bindings: Env
  Variables: {
    /** The signed-in learner, set by `requireViewer` or `optionalViewer`. */
    viewerId?: string
  }
}

/** The visitor's address. Cloudflare sets this header itself, so no client can forge it. */
export const CLIENT_ADDRESS_HEADER = "cf-connecting-ip"
