import { NextFunction, Request, Response } from "express";
import { HttpException } from "../exceptions/http-exception";
import { ORDER_STATUSES, OrderStatus } from "../types/order.type";
import { ProductInput } from "../types/product.type";

type Errors = Record<string, string>;

const IMAGE_PATH = /^\/(images|api\/v1\/images)\/[\w-]+\.(jpg|jpeg|png|webp)$/;

const fail = (next: NextFunction, errors: Errors) => next(new HttpException(400, Object.values(errors)[0], errors));

const readProduct = (body: Record<string, unknown>, partial: boolean) => {
  const errors: Errors = {};
  const product: Partial<ProductInput> = {};
  const skip = (key: string) => partial && body[key] === undefined;

  const text = (key: "name" | "description" | "category", label: string, max: number) => {
    if (skip(key)) return;
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (!value || value.length > max) errors[key] = `${label} must be 1 to ${max} characters.`;
    product[key] = value;
  };
  const whole = (key: "price" | "stock", label: string, min: number, max: number) => {
    if (skip(key)) return;
    const value = body[key];
    if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
      errors[key] = `${label} must be a whole number from ${min} to ${max}.`;
    }
    product[key] = value as number;
  };

  text("name", "Name", 100);
  text("description", "Description", 500);
  text("category", "Category", 40);
  whole("price", "Price", 1, 1_000_000);
  whole("stock", "Stock", 0, 100_000);
  if (!skip("image")) {
    if (typeof body.image !== "string" || !IMAGE_PATH.test(body.image)) errors.image = "Choose a photo.";
    product.image = body.image as string;
  }
  if (!skip("featured")) product.featured = body.featured === true;
  for (const key of ["light", "water"] as const) {
    if (body[key] === undefined) continue;
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if (value.length > 80) errors[key] = "Use 80 characters or fewer.";
    product[key] = value;
  }
  return { errors, product };
};

const validateProduct = (partial: boolean) => (req: Request, _res: Response, next: NextFunction) => {
  const { errors, product } = readProduct((req.body ?? {}) as Record<string, unknown>, partial);
  if (Object.keys(errors).length > 0) return fail(next, errors);
  if (Object.keys(product).length === 0) return fail(next, { product: "There is nothing to change." });

  req.body = product;
  next();
};

export const validateNewProduct = validateProduct(false);
export const validateProductChanges = validateProduct(true);

export const validateOrderStatus = (req: Request, _res: Response, next: NextFunction) => {
  const { status, estimatedDelivery } = (req.body ?? {}) as Record<string, unknown>;
  if (!ORDER_STATUSES.includes(status as OrderStatus)) return fail(next, { status: "Choose an order status." });

  const date = typeof estimatedDelivery === "string" && estimatedDelivery ? new Date(estimatedDelivery) : undefined;
  if (date && Number.isNaN(date.getTime())) return fail(next, { estimatedDelivery: "Enter a valid delivery date." });
  if (date && date.getTime() < new Date().setHours(0, 0, 0, 0)) {
    return fail(next, { estimatedDelivery: "The arrival date cannot be in the past." });
  }

  req.body = { status, ...(date && { estimatedDelivery: date }) };
  next();
};
