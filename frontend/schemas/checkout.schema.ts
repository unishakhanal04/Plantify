import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the name of the person receiving it.").max(80, "Use 80 characters or fewer."),
  email: z.email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .refine((value) => /^9[678]\d{8}$/.test(value.replace(/[\s-]/g, "").replace(/^\+?977/, "")), "Enter a 10-digit mobile number, such as 98XXXXXXXX."),
  city: z.string().trim().min(2, "Enter your city.").max(60, "Use 60 characters or fewer."),
  location: z.string().trim().min(2, "Enter your area or a nearby landmark.").max(100, "Use 100 characters or fewer."),
  street: z.string().trim().min(3, "Enter your delivery address.").max(160, "Use 160 characters or fewer."),
  note: z.string().trim().max(300, "Use 300 characters or fewer."),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
