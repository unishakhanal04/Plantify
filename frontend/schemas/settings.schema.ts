import { z } from "zod";
import { emailSchema, fullNameSchema, newPasswordSchema } from "./auth.schema";

export const profileSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  careNotes: z.boolean(),
  /** Only asked for when the email address changes. The server checks it. */
  currentPassword: z.string(),
  plantInterests: z.array(z.enum(["indoor", "outdoor", "flowering", "succulents"])).max(4),
  preferredLight: z.enum(["", "low", "indirect", "bright", "full sun"]),
  petFriendlyOnly: z.boolean(),
  careReminders: z.boolean(),
  orderNotifications: z.boolean(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Repeat your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Your passwords do not match.",
    path: ["confirmPassword"],
  });

export type PasswordFormData = z.infer<typeof passwordSchema>;
