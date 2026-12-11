import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/validation/auth";
import { interpolate } from "@/lib/format";
import { ASSIGNABLE_ROLES, SCOPABLE_AREAS } from "@/store/team/types";

type V = Dictionary["admin"]["team"]["validation"];
type AuthV = Dictionary["auth"]["validation"];

/** Invite modal. `scope` only matters for editors (Figma "Editor can access") — at least one area. */
export const inviteSchema = (v: V) =>
  z
    .object({
      email: z.string().trim().min(1, { error: v.emailRequired }).pipe(z.email({ error: v.emailInvalid })),
      role: z.enum(ASSIGNABLE_ROLES),
      scope: z.array(z.enum(SCOPABLE_AREAS)),
    })
    .refine((d) => d.role !== "editor" || d.scope.length > 0, { error: v.scopeEmpty, path: ["scope"] });
export type InviteFormValues = z.infer<ReturnType<typeof inviteSchema>>;

/** Manage-member dialog (role + scope). */
export const memberAccessSchema = (v: V) =>
  z
    .object({ role: z.enum(ASSIGNABLE_ROLES), scope: z.array(z.enum(SCOPABLE_AREAS)) })
    .refine((d) => d.role !== "editor" || d.scope.length > 0, { error: v.scopeEmpty, path: ["scope"] });
export type MemberAccessValues = z.infer<ReturnType<typeof memberAccessSchema>>;

/** Accept-invite page: name + new password (same policy as reset-password). */
export const acceptInviteSchema = (v: AuthV) =>
  z
    .object({
      name: z.string().trim().min(1, { error: v.nameRequired }).max(120),
      password: z
        .string()
        .min(PASSWORD_MIN, { error: interpolate(v.passwordTooShort, { min: PASSWORD_MIN }) })
        .max(PASSWORD_MAX, { error: interpolate(v.passwordTooLong, { max: PASSWORD_MAX }) }),
      confirm: z.string(),
    })
    .refine((d) => d.password === d.confirm, { error: v.passwordsDontMatch, path: ["confirm"] });
export type AcceptInviteValues = z.infer<ReturnType<typeof acceptInviteSchema>>;
