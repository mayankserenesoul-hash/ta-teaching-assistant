import { z } from "zod";

export const nicknameSchema = z
  .string()
  .transform((v) => v.trim().replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(3, "Nickname must be at least 3 characters.")
      .max(20, "Nickname can be at most 20 characters.")
      .regex(/^[\p{L}\p{M}\p{N}_ ]+$/u, "Use only letters, numbers, spaces and underscores.")
      .refine((v) => !/\d{6,}/.test(v), "Please don't use a phone number or long number."),
  );

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password is too long.");

export const signupSchema = z.object({
  nickname: nicknameSchema,
  password: passwordSchema,
  classNum: z.number().int().min(1).max(12).optional(),
});

export const loginSchema = z.object({
  nickname: z.string().trim().min(1).max(40),
  password: z.string().min(1).max(128),
});

/** First error message from a failed check, written for a student. */
export function firstMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check what you typed.";
}
