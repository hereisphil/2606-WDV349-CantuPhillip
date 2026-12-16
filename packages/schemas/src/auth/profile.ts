import { z } from "zod"

import { displayNameSchema } from "./display-name"
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_TOO_LONG_MESSAGE,
  passwordSchema,
} from "./sign-up"

/**
 * The profile page's rename form (#244). The API keeps the same rules on
 * `POST /api/auth/update-user`, which takes this field and no other.
 */
export const renameSchema = z.object({ name: displayNameSchema })

export type RenameInput = z.infer<typeof renameSchema>

/**
 * The profile page's password form (#244). The new password keeps the
 * sign-up rules; the API also checks it against known breaches.
 */
export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Enter your current password.")
    .max(PASSWORD_MAX_LENGTH, PASSWORD_TOO_LONG_MESSAGE),
  newPassword: passwordSchema,
})

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
