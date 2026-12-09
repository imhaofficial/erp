import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email")
  .max(254);

export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters")
  .max(128, "Too long")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[0-9]/, "Add a number")
  .regex(/[^a-zA-Z0-9]/, "Add a symbol");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(128),
});

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name").max(120),
  email: emailSchema,
  password: passwordSchema,
  companyName: z.string().trim().min(2, "Enter your company").max(160),
  companyCity: z.string().trim().min(2).max(80).default("Riyadh"),
  vatNumber: z.string().trim().max(32).optional(),
});

export function flattenZodErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}
