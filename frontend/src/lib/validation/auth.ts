import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Mirrors backend PASSWORD_POLICY (backend/src/domain/user/User.ts). */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

type V = Dictionary["auth"]["validation"];

/**
 * Schemas are factories so error messages come from the current locale's dictionary.
 * Build them with useMemo in the form: `const schema = useMemo(() => signInSchema(t.validation), [t])`.
 */
const email = (v: V) => z.string().trim().min(1, { error: v.emailRequired }).pipe(z.email({ error: v.emailInvalid }));

export const signInSchema = (v: V) =>
  z.object({
    email: email(v),
    password: z.string().min(1, { error: v.passwordRequired }),
    remember: z.boolean(),
  });
export type SignInValues = z.infer<ReturnType<typeof signInSchema>>;

export const forgotPasswordSchema = (v: V) => z.object({ email: email(v) });
export type ForgotPasswordValues = z.infer<ReturnType<typeof forgotPasswordSchema>>;

export const resetPasswordSchema = (v: V) =>
  z
    .object({
      password: z
        .string()
        .min(PASSWORD_MIN, { error: v.passwordTooShort.replace("{min}", String(PASSWORD_MIN)) })
        .max(PASSWORD_MAX, { error: v.passwordTooLong.replace("{max}", String(PASSWORD_MAX)) }),
      confirm: z.string(),
    })
    .refine((d) => d.password === d.confirm, { error: v.passwordsDontMatch, path: ["confirm"] });
export type ResetPasswordValues = z.infer<ReturnType<typeof resetPasswordSchema>>;
