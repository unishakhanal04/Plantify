import { NextFunction, Request, Response } from "express";
import { ProductService } from "../services/product.services";
import { PRODUCT_SORTS, ProductSort } from "../types/product.type";
import { sendSuccess } from "../utils/apihelper.util";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 200;

const toText = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim().slice(0, 80) : undefined;

const toPositiveInt = (value: unknown, fallback: number, max: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, max) : fallback;
};

const toPrice = (value: unknown) => {
  const parsed = typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, category, search, sort, minPrice, maxPrice, light, petSafe } = req.query;
    const products = await ProductService.getProducts({
      page: toPositiveInt(page, 1, 1000),
      limit: toPositiveInt(limit, DEFAULT_LIMIT, MAX_LIMIT),
      category: toText(category)?.toLowerCase(),
      search: toText(search),
      minPrice: toPrice(minPrice),
      maxPrice: toPrice(maxPrice),
      light: toText(light),
      petSafe: petSafe === "true" ? true : petSafe === "false" ? false : undefined,
      sort: PRODUCT_SORTS.includes(sort as ProductSort) ? (sort as ProductSort) : "featured",
    });
    sendSuccess(res, products, "Products retrieved successfully");
  } catch (err) {
    next(err);
  }
};

export const getProductBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await ProductService.getProductBySlug(String(req.params.slug).toLowerCase());
    sendSuccess(res, product, "Product retrieved successfully");
  } catch (err) {
    next(err);
  }
};
