import { z } from "zod"

import { EMAIL_MAX_LENGTH, passwordSchema } from "./sign-up"

/**
 * One email address, for "Forgot password?" and "Send a new link" (#175). The
 * API answers the same whether or not it has an account.
 */
export const emailRequestSchema = z.object({
  email: z
    .email("Enter a valid email address.")
    .max(
      EMAIL_MAX_LENGTH,
      `Use an email address of ${String(EMAIL_MAX_LENGTH)} characters or fewer.`
    ),
})

export type EmailRequestInput = z.infer<typeof emailRequestSchema>

/** The reset page's form. The new password keeps the sign-up rules. */
export const resetPasswordSchema = z.object({ newPassword: passwordSchema })

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
