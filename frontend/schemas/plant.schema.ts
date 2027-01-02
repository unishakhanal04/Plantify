import { z } from "zod";

const whole = (min: number, max: number) =>
  z.number(`Enter a number from ${min} to ${max}.`).int("Use a whole number.").min(min, `Use ${min} or more.`).max(max, `Use ${max} or less.`);

export const plantSchema = z.object({
  productSlug: z.string(),
  nickname: z.string().trim().max(40, "Use 40 characters or fewer."),
  name: z.string().trim().min(1, "Enter a name.").max(60, "Use 60 characters or fewer."),
  room: z.string().trim().min(1, "Enter a room.").max(40, "Use 40 characters or fewer."),
  light: z.string().min(1),
  waterEveryDays: whole(1, 90),
  waterMl: whole(10, 5000),
  daysSinceWatered: whole(0, 90),
  mist: z.boolean(),
  rotate: z.boolean(),
});

export type PlantFormData = z.infer<typeof plantSchema>;
