import { z } from "zod";

export const emailSchema = z.email("Enter a valid email address.");
export const fullNameSchema = z.string().trim().min(2, "Enter your full name.").max(80, "Use 80 characters or fewer.");
export const newPasswordSchema = z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer.");

export const registerSchema = z
  .object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: newPasswordSchema,
  confirmPassword: z.string().min(1, "Repeat your password."),
  careNotes: z.boolean(),
})
  .refine((data) => data.password === data.confirmPassword, {
    message: "Your passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({ newPassword: newPasswordSchema, confirmPassword: z.string().min(1, "Repeat your password.") })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Your passwords do not match.",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
