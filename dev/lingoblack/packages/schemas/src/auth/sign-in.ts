import { z } from "zod"

import { PASSWORD_MIN_LENGTH, PASSWORD_TOO_SHORT_MESSAGE } from "./sign-up"

export const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(PASSWORD_MIN_LENGTH, PASSWORD_TOO_SHORT_MESSAGE),
})

export type SignInInput = z.infer<typeof signInSchema>

/**
 * `GET /api/auth/sign-in-methods`: the ways to sign in besides email (#107).
 * Google only where its keys are set; passkeys work everywhere.
 */
export const signInMethodsSchema = z.object({
  google: z.boolean(),
})

export type SignInMethods = z.infer<typeof signInMethodsSchema>

/** One of the learner's passkeys, as Settings lists it (#107). */
export const passkeySummarySchema = z.object({
  id: z.string(),
  /** Which password manager made it, when the API could tell. */
  name: z.string().nullish(),
  createdAt: z.iso.datetime({ offset: true }),
})

export const passkeyListSchema = z.array(passkeySummarySchema)

export type PasskeySummary = z.infer<typeof passkeySummarySchema>

/** `GET /api/auth/list-accounts`: how the learner signs in, by provider (#107). */
export const signInAccountListSchema = z.array(
  z.object({ providerId: z.string() })
)
