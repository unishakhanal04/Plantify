import { NextFunction, Request, Response } from "express";
import { AdminService } from "../services/admin.services";
import { NewsletterService } from "../services/newsletter.services";
import { ORDER_STATUSES, OrderStatus } from "../types/order.type";
import { sendSuccess } from "../utils/apihelper.util";

const PAGE_SIZE = 20;

/** Runs a handler and passes any error on to the global error handler. */
const handle =
  (action: (req: Request) => Promise<unknown>, message: string, status = 200) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      sendSuccess(res, (await action(req)) ?? null, message, status);
    } catch (err) {
      next(err);
    }
  };

const id = (req: Request) => String(req.params.id);

export const getOverview = handle(() => AdminService.getOverview(), "Overview retrieved");

const readList = ({ query: { search, page } }: Request) => {
  const pageNumber = Number(page);
  return {
    page: Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1,
    limit: PAGE_SIZE,
    search: typeof search === "string" && search.trim() ? search.trim().slice(0, 80) : undefined,
  };
};

export const getAllOrders = handle((req) => {
  const { status } = req.query;
  return AdminService.getOrders({
    ...readList(req),
    status: ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : undefined,
  });
}, "Orders retrieved");

export const getSubscribers = handle((req) => NewsletterService.getSubscribers(readList(req)), "Subscribers retrieved");
export const getCustomers = handle((req) => AdminService.getCustomers(readList(req)), "Customers retrieved");

export const changeOrderStatus = handle(
  (req) => AdminService.changeOrderStatus(id(req), req.body.status, req.body.estimatedDelivery),
  "Order updated."
);

export const createProduct = handle((req) => AdminService.createProduct(req.body), "Product added.", 201);
export const updateProduct = handle((req) => AdminService.updateProduct(id(req), req.body), "Product saved.");
export const deleteProduct = handle((req) => AdminService.deleteProduct(id(req)), "Product deleted.");
export const uploadImage = handle((req) => AdminService.saveImage(req.body), "Photo uploaded.", 201);
