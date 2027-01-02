import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { HttpException } from "../exceptions/http-exception";
import { CartLine } from "../types/cart.type";
import { RESET_LINK_ERROR } from "../utils/password-reset.util";
import { CARE_KINDS, CareKind, CreatePlantDTO } from "../types/plant.type";
import { LIGHT_PREFERENCES, PLANT_INTERESTS, PlantInterest, LightPreference } from "../types/user.type";

type Errors = Record<string, string>;

const isValidEmail = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const isValidBirthDate = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = new Date(value).getTime();
  return !Number.isNaN(time) && time < Date.now() && time > Date.UTC(1900, 0, 1);
};

const normaliseEmail = (email: string) => email.trim().toLowerCase();

// bcrypt only reads the first 72 bytes, so longer passwords would be silently cut.
const isValidNewPassword = (value: unknown): value is string =>
  typeof value === "string" && value.length >= 8 && Buffer.byteLength(value) <= 72;

const fail = (next: NextFunction, errors: Errors) =>
  next(new HttpException(400, Object.values(errors)[0], errors));

export const validateRegister = (req: Request, _res: Response, next: NextFunction) => {
  const { fullName, email, password, dateOfBirth, careNotes } = (req.body ?? {}) as Record<string, unknown>;
  const errors: Errors = {};

  const name = typeof fullName === "string" ? fullName.trim() : "";
  if (name.length < 2 || name.length > 80) errors.fullName = "Full name must be 2 to 80 characters.";
  if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (!isValidNewPassword(password)) {
    errors.password = "Password must be 8 to 72 characters.";
  }
  if (dateOfBirth !== undefined && !isValidBirthDate(dateOfBirth)) errors.dateOfBirth = "Enter a valid date of birth.";
  if (Object.keys(errors).length > 0) return fail(next, errors);

  req.body = {
    fullName: name,
    email: normaliseEmail(email as string),
    password,
    dateOfBirth,
    careNotes: careNotes === true,
  };
  next();
};

export const validateProfile = (req: Request, _res: Response, next: NextFunction) => {
  const { fullName, email, careNotes, currentPassword, plantInterests, preferredLight, petFriendlyOnly, careReminders, orderNotifications } = (req.body ?? {}) as Record<string, unknown>;
  const errors: Errors = {};

  const name = typeof fullName === "string" ? fullName.trim() : "";
  if (name.length < 2 || name.length > 80) errors.fullName = "Full name must be 2 to 80 characters.";
  if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (!Array.isArray(plantInterests) || plantInterests.length > 4 || plantInterests.some((value) => !PLANT_INTERESTS.includes(value as PlantInterest))) errors.plantInterests = "Choose up to four valid plant interests.";
  if (preferredLight !== undefined && preferredLight !== "" && !LIGHT_PREFERENCES.includes(preferredLight as LightPreference)) errors.preferredLight = "Choose a valid light preference.";
  if (typeof petFriendlyOnly !== "boolean") errors.petFriendlyOnly = "Choose whether you prefer pet-friendly plants.";
  if (typeof careReminders !== "boolean") errors.careReminders = "Choose whether to receive plant-care reminders.";
  if (typeof orderNotifications !== "boolean") errors.orderNotifications = "Choose whether to receive order notifications.";
  if (Object.keys(errors).length > 0) return fail(next, errors);

  req.body = {
    fullName: name,
    email: normaliseEmail(email as string),
    careNotes: careNotes === true,
    currentPassword: typeof currentPassword === "string" ? currentPassword : "",
    plantInterests: (plantInterests as PlantInterest[]).slice(),
    ...(typeof preferredLight === "string" && preferredLight && { preferredLight: preferredLight as LightPreference }),
    petFriendlyOnly: petFriendlyOnly === true,
    careReminders: careReminders === true,
    orderNotifications: orderNotifications !== false,
  };
  next();
};

export const validatePasswordChange = (req: Request, _res: Response, next: NextFunction) => {
  const { currentPassword, newPassword } = (req.body ?? {}) as Record<string, unknown>;
  const errors: Errors = {};

  if (typeof currentPassword !== "string" || !currentPassword) errors.currentPassword = "Enter your current password.";
  if (!isValidNewPassword(newPassword)) errors.newPassword = "Password must be 8 to 72 characters.";
  if (Object.keys(errors).length > 0) return fail(next, errors);

  req.body = { currentPassword, newPassword };
  next();
};

export const validateForgotPassword = (req: Request, _res: Response, next: NextFunction) => {
  const { email } = (req.body ?? {}) as Record<string, unknown>;
  if (!isValidEmail(email)) return fail(next, { email: "Enter a valid email address." });

  req.body = { email: normaliseEmail(email) };
  next();
};

export const validateResetPassword = (req: Request, _res: Response, next: NextFunction) => {
  const { token, newPassword } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof token !== "string" || !/^[\w-]{43}$/.test(token)) return fail(next, { token: RESET_LINK_ERROR });
  if (!isValidNewPassword(newPassword)) return fail(next, { newPassword: "Password must be 8 to 72 characters." });

  req.body = { token, newPassword };
  next();
};

export const validateLogin = (req: Request, _res: Response, next: NextFunction) => {
  const { email, password } = (req.body ?? {}) as Record<string, unknown>;
  const errors: Errors = {};

  if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  if (typeof password !== "string" || !password) errors.password = "Password is required.";
  if (Object.keys(errors).length > 0) return fail(next, errors);

  req.body = { email: normaliseEmail(email as string), password };
  next();
};

// The same rule as the form (Zod's email check), so both accept the same addresses.
const NEWSLETTER_EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export const validateNewsletter = (req: Request, _res: Response, next: NextFunction) => {
  const { email } = (req.body ?? {}) as Record<string, unknown>;
  if (!isValidEmail(email) || !NEWSLETTER_EMAIL.test(email.trim())) return fail(next, { email: "Enter a valid email address." });

  req.body = { email: normaliseEmail(email) };
  next();
};

export const validatePlant = (req: Request, _res: Response, next: NextFunction) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const errors: Errors = {};

  const text = (key: string, label: string, max: number) => {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (!value || value.length > max) errors[key] = `${label} must be 1 to ${max} characters.`;
    return value;
  };
  const whole = (key: string, label: string, min: number, max: number) => {
    const value = body[key];
    if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
      errors[key] = `${label} must be a whole number from ${min} to ${max}.`;
    }
    return value as number;
  };

  const dto: CreatePlantDTO = {
    name: text("name", "Plant name", 60),
    room: text("room", "Room", 40),
    light: text("light", "Light", 40),
    waterEveryDays: whole("waterEveryDays", "Days between watering", 1, 90),
    waterMl: whole("waterMl", "Water amount", 10, 5000),
    lastWateredAt: new Date(typeof body.lastWateredAt === "string" ? body.lastWateredAt : NaN),
    mist: body.mist === true,
    rotate: body.rotate === true,
    ...(typeof body.nickname === "string" && body.nickname.trim() && { nickname: body.nickname.trim().slice(0, 40) }),
    ...(typeof body.productSlug === "string" && body.productSlug && { productSlug: body.productSlug }),
  };
  // One day of slack covers a phone or laptop clock that runs ahead.
  const time = dto.lastWateredAt.getTime();
  if (Number.isNaN(time) || time > Date.now() + 86_400_000) errors.lastWateredAt = "Enter when you last watered it.";
  if (Object.keys(errors).length > 0) return fail(next, errors);

  req.body = dto;
  next();
};

export const validateCare = (req: Request, _res: Response, next: NextFunction) => {
  const { kind } = (req.body ?? {}) as Record<string, unknown>;
  if (!CARE_KINDS.includes(kind as CareKind)) return fail(next, { kind: "Choose a care task." });

  req.body = { kind };
  next();
};

const MAX_CART_LINES = 100;

const readCartLines = (items: unknown): CartLine[] | null => {
  const isLine = (item: unknown): item is CartLine => {
    const line = item as Partial<CartLine> | null;
    return typeof line?.productId === "string" && Number.isInteger(line.quantity) && (line.quantity as number) > 0;
  };
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_CART_LINES || !items.every(isLine)) return null;
  return items.map(({ productId, quantity }) => ({ productId, quantity }));
};

export const validateCart = (req: Request, _res: Response, next: NextFunction) => {
  const items = readCartLines(req.body?.items);
  if (!items) return fail(next, { items: "This cart could not be read." });

  req.body = { items };
  next();
};

export const validateOrder = (req: Request, _res: Response, next: NextFunction) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const address = (body.address ?? {}) as Record<string, unknown>;
  const errors: Errors = {};

  const text = (key: string, label: string, min: number, max: number) => {
    const value = typeof address[key] === "string" ? address[key].trim() : "";
    if (value.length < min || value.length > max) errors[key] = `${label} must be ${min} to ${max} characters.`;
    return value;
  };

  const items = readCartLines(body.items);
  if (!items || !items.every((item) => isValidObjectId(item.productId))) errors.items = "This cart could not be read.";
  const fullName = text("fullName", "Full name", 2, 80);
  const city = text("city", "City", 2, 60);
  const location = text("location", "Area or landmark", 2, 100);
  const street = text("street", "Delivery address", 3, 160);
  const { email } = address;
  if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
  const note = text("note", "Delivery note", 0, 300);
  const phone = String(address.phone ?? "").replace(/[\s-]/g, "").replace(/^\+?977/, "");
  if (!/^9[678]\d{8}$/.test(phone)) errors.phone = "Enter a 10-digit mobile number, such as 98XXXXXXXX.";
  const { requestId, expectedTotal } = body;
  if (typeof requestId !== "string" || !/^[\w-]{16,64}$/.test(requestId) || typeof expectedTotal !== "number") {
    errors.request = "This order could not be read. Please refresh the page and try again.";
  }
  if (Object.keys(errors).length > 0) return fail(next, errors);

  req.body = { requestId, expectedTotal, items, address: { fullName, email: normaliseEmail(email as string), phone, city, location, street, ...(note && { note }) } };
  next();
};
