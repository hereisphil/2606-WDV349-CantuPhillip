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
