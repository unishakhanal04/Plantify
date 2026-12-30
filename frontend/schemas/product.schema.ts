import { z } from "zod";

const whole = (min: number, max: number) =>
  z.number("Enter a number.").int("Use a whole number.").min(min, `Use ${min} or more.`).max(max, `Use ${max.toLocaleString("en-IN")} or less.`);

export const productSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(100, "Use 100 characters or fewer."),
  description: z.string().trim().min(1, "Enter a short description.").max(500, "Use 500 characters or fewer."),
  category: z.string().min(1, "Choose a category."),
  price: whole(1, 1_000_000),
  stock: whole(0, 100_000),
  light: z.string().trim().max(80, "Use 80 characters or fewer."),
  water: z.string().trim().max(80, "Use 80 characters or fewer."),
  featured: z.boolean(),
});

export type ProductFormData = z.infer<typeof productSchema>;
