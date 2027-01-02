import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { CONSTANTS } from "./config/constant";
import { HttpException } from "./exceptions/http-exception";
import adminRoutes from "./routes/admin.routes";
import cartRoutes from "./routes/cart.routes";
import categoryRoutes from "./routes/category.routes";
import careActivityRoutes from "./routes/care-activity.routes";
import newsletterRoutes from "./routes/newsletter.routes";
import notificationRoutes from "./routes/notification.routes";
import orderRoutes from "./routes/order.routes";
import plantRoutes from "./routes/plant.routes";
import plantIdentificationRoutes from "./routes/plant-identification.routes";
import plantCareGuideRoutes from "./routes/plant-care-guide.routes";
import productRoutes from "./routes/product.routes";
import userRoutes from "./routes/user.routes";
import { sendError } from "./utils/apihelper.util";

const app = express();

app.use(cors({ origin: CONSTANTS.FRONTEND_URL }));
app.use("/api/v1/plant-identification", express.raw({ type: "image/*", limit: "6mb" }), plantIdentificationRoutes);
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "Plantify API is running" });
});

// Product photos uploaded by an admin. Names are random, so they can be cached for good.
app.use(
  "/api/v1/images",
  express.static(CONSTANTS.UPLOAD_DIR, {
    index: false,
    immutable: true,
    maxAge: "365d",
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  })
);

// API routes
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/care-guides", plantCareGuideRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/care-activities", careActivityRoutes);
app.use("/api/v1/newsletter", newsletterRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/plants", plantRoutes);
app.use("/api/v1/orders", orderRoutes);

app.use((req, _res, next) => {
  next(new HttpException(404, `Route not found: ${req.method} ${req.path}`));
});

// Global error handler
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpException) {
    return sendError(res, err.message, err.status, err.errors);
  }

  // Errors raised by express.json(), e.g. malformed or oversized bodies.
  if (err.status && err.status >= 400 && err.status < 500) {
    return sendError(res, "Invalid request body", err.status);
  }

  console.error(err);
  sendError(res, "Internal server error", 500);
});

export default app;
