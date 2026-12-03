import {
  DISPLAY_NAME_MAX_LENGTH,
  displayNameSchema,
  isReservedDisplayName,
  tidyDisplayName,
} from "@workspace/schemas/auth/display-name"
import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  TERMS_VERSION,
  isReservedEmail,
  meetsPasswordRules,
} from "@workspace/schemas/auth/sign-up"
import { parseApiEnv } from "@workspace/schemas/env/api"
import type { BetterAuthOptions } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware } from "better-auth/api"
// `minimal` leaves out Kysely, which the Drizzle adapter never uses.
import { betterAuth } from "better-auth/minimal"
import { haveIBeenPwned } from "better-auth/plugins/haveibeenpwned"

import { database } from "../db/client"
import {
  accounts,
  rateLimits,
  sessions,
  users,
  verifications,
} from "../db/schema"
import {
  bodyInviteHash,
  claimInvite,
  isInviteOpen,
  recordInviteAccount,
  releaseInvite,
} from "./invites"
import { isTrustedOrigin } from "./same-origin"
import { BRAND } from "@workspace/schemas/brand"

type Auth = ReturnType<typeof betterAuth<BetterAuthOptions>>

/** The auth routes the web app calls (`apps/web/src/lib/auth.ts`, `queries.ts`). */
export const AUTH_PATHS_IN_USE: readonly string[] = [
  "/sign-up/email",
  "/sign-in/email",
  "/sign-out",
  "/get-session",
  // The profile page (#244): a new name, and a new password.
  "/update-user",
  "/change-password",
]

// Every other route Better Auth registers answers 404 (#184). Turn one back on
// only with the feature that needs it: `change-email` with a verification email, say.
const UNUSED_AUTH_PATHS = [
  "/account-info",
  "/change-email",
  "/delete-user",
  "/delete-user/callback",
  "/error",
  "/get-access-token",
  "/link-social",
  "/list-accounts",
  "/list-sessions",
  "/ok",
  "/refresh-token",
  "/request-password-reset",
  "/reset-password",
  "/revoke-other-sessions",
  "/revoke-session",
  "/revoke-sessions",
  "/send-verification-email",
  "/sign-in/social",
  "/unlink-account",
  "/update-session",
  "/verify-email",
  "/verify-password",
]

// `disabledPaths` matches whole paths, so routes with a parameter are refused in `hooks.before`.
const UNUSED_AUTH_ROUTES = new Set(["/callback/:id", "/reset-password/:token"])

// New accounts from one address: room for a household, not for a script.
const SIGN_UP_LIMIT = { window: 60, max: 5 }

// Every route that sets a password, and the body field that carries it.
const NEW_PASSWORD_FIELD: Partial<Record<string, string>> = {
  "/sign-up/email": "password",
  "/change-password": "newPassword",
  "/reset-password": "newPassword",
}

/** The password a request wants to set, if it is one of those routes. */
function newPassword(path: string, body: unknown): unknown {
  const field = NEW_PASSWORD_FIELD[path]
  if (field === undefined || typeof body !== "object" || body === null) {
    return undefined
  }
  return (body as Record<string, unknown>)[field]
}

/** True when a sign-up body accepts the current Terms of Service (#170). */
function acceptsTerms(body: unknown): boolean {
  return (
    typeof body === "object" &&
    body !== null &&
    (body as Record<string, unknown>).acceptedTermsVersion === TERMS_VERSION
  )
}

/** One answer for a missing, unknown, used or revoked code, so none is told apart. */
function inviteInvalid(): APIError {
  return new APIError("BAD_REQUEST", {
    code: "INVITE_INVALID",
    message: "That invite code doesn't work",
  })
}

/** A field of a request body, if the body is an object. */
function bodyField(body: unknown, field: string): unknown {
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)[field]
    : undefined
}

// A profile picture's URL. Nothing shows one yet; Google sign-in (#107) will send one.
const IMAGE_URL_MAX_LENGTH = 2_048

/**
 * Refuses an email or profile image no page could use, on every path that
 * saves a user: sign-up, Google (#107) and any later update (#184).
 */
function checkProfileFields(user: { email?: unknown; image?: unknown }): void {
  if (typeof user.email === "string" && user.email.length > EMAIL_MAX_LENGTH) {
    throw new APIError("BAD_REQUEST", {
      code: "EMAIL_TOO_LONG",
      message: `Use an email address of ${String(EMAIL_MAX_LENGTH)} characters or fewer`,
    })
  }
  const { image } = user
  if (
    typeof image === "string" &&
    (image.length > IMAGE_URL_MAX_LENGTH || !image.startsWith("https://"))
  ) {
    throw new APIError("BAD_REQUEST", {
      code: "IMAGE_INVALID",
      message: `A profile image is an https URL of ${String(IMAGE_URL_MAX_LENGTH)} characters or fewer`,
    })
  }
}

/**
 * A name LingoBlack can save: tidied, not blank, and not one that passes for
 * the product's or Klopo's (`@workspace/schemas/auth/display-name`). Otherwise `null`.
 */
function savableName(name: string): string | null {
  const tidy = tidyDisplayName(name)
  return tidy === "" || isReservedDisplayName(tidy) ? null : tidy
}

/**
 * Why a new name is refused, by the rules the sign-up form keeps
 * (`displayNameSchema`), or `null` when it is fine.
 */
function nameRefusal(name: unknown): APIError | null {
  if (typeof name === "string" && displayNameSchema.safeParse(name).success) {
    return null
  }
  if (typeof name === "string" && isReservedDisplayName(name)) {
    return new APIError("BAD_REQUEST", {
      code: "NAME_RESERVED",
      message: `That name is kept for the ${BRAND.name} team`,
    })
  }
  if (typeof name === "string" && tidyDisplayName(name) !== "") {
    return new APIError("BAD_REQUEST", {
      code: "NAME_TOO_LONG",
      message: `Use a name of ${String(DISPLAY_NAME_MAX_LENGTH)} characters or fewer`,
    })
  }
  return new APIError("BAD_REQUEST", {
    code: "NAME_REQUIRED",
    message: "Enter a name",
  })
}

/**
 * `/update-user` changes the name and nothing else (#244). The picture and the
 * email wait for features that need them (#107, #175).
 */
function checkRename(body: unknown): void {
  const fields =
    typeof body === "object" && body !== null ? Object.keys(body) : []
  if (fields.length !== 1 || fields[0] !== "name") {
    throw new APIError("BAD_REQUEST", {
      code: "ONLY_NAME_CHANGES",
      message: "Only the name can be changed here",
    })
  }
  const refusal = nameRefusal(bodyField(body, "name"))
  if (refusal !== null) throw refusal
}

/**
 * Sign-in, on Better Auth's defaults. The reason for each setting, and what
 * must stay on, is the sign-in checklist in docs/security.md.
 */
function authOptions(env: Env): BetterAuthOptions {
  const { BETTER_AUTH_SECRET, BETTER_AUTH_URL } = parseApiEnv(env)
  const db = database(env.DB)
  // The invite each sign-up request claimed, so a failed one can give it back.
  const claims = new WeakMap<Request, { hash: string; claimedAt: Date }>()

  return {
    appName: BRAND.name,
    // The trusted origin, and `https` is what marks cookies `Secure`.
    baseURL: BETTER_AUTH_URL,
    // Locally, also the dev server opened from a phone (`isTrustedOrigin`).
    trustedOrigins: (request) => {
      const origin = request?.headers.get("Origin")
      return isTrustedOrigin(origin, BETTER_AUTH_URL) ? [origin] : []
    },
    secret: BETTER_AUTH_SECRET,
    disabledPaths: UNUSED_AUTH_PATHS,
    database: drizzleAdapter(db, {
      provider: "sqlite",
      // Our tables are plural: `users`, `sessions`, `accounts`.
      usePlural: true,
      schema: { users, sessions, accounts, verifications, rateLimits },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    user: {
      additionalFields: {
        // The app's language for this learner. Never set from a sign-up body.
        uiLocale: {
          type: "string",
          required: false,
          defaultValue: "en",
          input: false,
        },
        // Which Terms the learner accepted, and when. Only the server sets them.
        termsVersion: { type: "string", required: false, input: false },
        termsAcceptedAt: { type: "date", required: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          // Tidies the name (`false` refuses it), records the Terms `hooks.before`
          // checked, then claims the invite (README, "Invite codes"). Google (#107) too.
          before: async (user, ctx) => {
            checkProfileFields(user)
            const name = savableName(user.name)
            if (name === null) return false
            const hash = await bodyInviteHash(ctx?.body)
            const claimedAt = new Date()
            if (hash === null || !(await claimInvite(db, hash, claimedAt))) {
              throw inviteInvalid()
            }
            if (ctx?.request) claims.set(ctx.request, { hash, claimedAt })
            return {
              data: {
                ...user,
                name,
                termsVersion: TERMS_VERSION,
                termsAcceptedAt: new Date(),
              },
            }
          },
          // The users row exists now, so the claimed invite can name it.
          after: async (user, ctx) => {
            const hash = await bodyInviteHash(ctx?.body)
            if (hash !== null) await recordInviteAccount(db, hash, user.id)
          },
        },
        // The same rule when a learner renames themselves later.
        update: {
          before: async (user) => {
            checkProfileFields(user)
            if (typeof user.name !== "string") return true
            const name = savableName(user.name)
            return name === null ? false : { data: { ...user, name } }
          },
        },
      },
    },
    hooks: {
      // Our rules on top of Better Auth's: current Terms, an address that gets mail,
      // no name passing for LingoBlack's, a capital, lowercase and symbol, an invite.
      before: createAuthMiddleware(async (ctx) => {
        if (UNUSED_AUTH_ROUTES.has(ctx.path)) throw new APIError("NOT_FOUND")
        if (ctx.path === "/sign-up/email" && !acceptsTerms(ctx.body)) {
          throw new APIError("BAD_REQUEST", {
            code: "TERMS_NOT_ACCEPTED",
            message: "Accept the Terms of Service to sign up",
          })
        }
        // Klopo's `authors@lingoblack.invalid` among them: taken first, it would
        // stop every course import (#184).
        const email = bodyField(ctx.body, "email")
        if (
          ctx.path === "/sign-up/email" &&
          typeof email === "string" &&
          isReservedEmail(email)
        ) {
          throw new APIError("BAD_REQUEST", {
            code: "EMAIL_RESERVED",
            message: "Use an email address that can get mail",
          })
        }
        const name = bodyField(ctx.body, "name")
        if (
          ctx.path === "/sign-up/email" &&
          typeof name === "string" &&
          isReservedDisplayName(name)
        ) {
          throw new APIError("BAD_REQUEST", {
            code: "NAME_RESERVED",
            message: `That name is kept for the ${BRAND.name} team`,
          })
        }
        if (ctx.path === "/update-user") checkRename(ctx.body)
        const password = newPassword(ctx.path, ctx.body)
        if (typeof password === "string" && !meetsPasswordRules(password)) {
          throw new APIError("BAD_REQUEST", {
            code: "PASSWORD_TOO_WEAK",
            message:
              "Password needs a capital, a lowercase letter and a symbol",
          })
        }
        // Before the ~110 ms password hash, so a bad code costs almost nothing (#191).
        if (ctx.path === "/sign-up/email") {
          const hash = await bodyInviteHash(ctx.body)
          if (hash === null || !(await isInviteOpen(db, hash))) {
            throw inviteInvalid()
          }
        }
        // A new password signs out every other device, whatever the body asks:
        // whoever knew the old one is shut out too (#175, #244).
        if (ctx.path === "/change-password") {
          return {
            context: {
              body: { ...(ctx.body as object), revokeOtherSessions: true },
            },
          }
        }
        return undefined
      }),
      // A sign-up that claimed an invite and then failed gives it back: two
      // sign-ups racing one email, say. README, "Invite codes".
      after: createAuthMiddleware(async (ctx) => {
        const claim = ctx.request && claims.get(ctx.request)
        if (claim && ctx.context.returned instanceof APIError) {
          await releaseInvite(db, claim.hash, claim.claimedAt)
        }
      }),
    },
    rateLimit: {
      // Said out loud: the default only turns on when it detects production,
      // and that detection is Node's, not a Worker's.
      enabled: true,
      // Memory is not shared across Worker instances, so the counts go in D1.
      storage: "database",
      // Sign-in keeps Better Auth's own rule: 3 tries in 10 seconds.
      customRules: { "/sign-up/email": SIGN_UP_LIMIT },
    },
    advanced: {
      // Cloudflare sets this header itself. Any client can send the default,
      // `X-Forwarded-For`, and so pretend to be a new address on every try.
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
      // Both default to off under a test runner. Never turn either on.
      disableOriginCheck: false,
      disableCSRFCheck: false,
    },
    // Refuses a new password found in a known breach. Only the first five
    // characters of its SHA-1 hash leave the Worker (docs/security.md).
    plugins: [haveIBeenPwned()],
    telemetry: { enabled: false },
  }
}

// A Worker only learns its environment per request, so build once per `env`.
const cache = new WeakMap<Env, Auth>()

/** Better Auth for this Worker's environment. */
export function auth(env: Env): Auth {
  const cached = cache.get(env)
  if (cached !== undefined) return cached

  const created = betterAuth(authOptions(env))
  cache.set(env, created)
  return created
}
