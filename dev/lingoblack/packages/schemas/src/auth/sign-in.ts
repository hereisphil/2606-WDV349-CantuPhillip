import { z } from "zod"

import { PASSWORD_MIN_LENGTH, PASSWORD_TOO_SHORT_MESSAGE } from "./sign-up"

export const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(PASSWORD_MIN_LENGTH, PASSWORD_TOO_SHORT_MESSAGE),
})

export type SignInInput = z.infer<typeof signInSchema>
