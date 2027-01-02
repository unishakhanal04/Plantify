import mongoose from "mongoose";
import { connectDB } from "../src/database/mongodb";
import { OrderModel } from "../src/models/order.model";
import { ProductModel } from "../src/models/product.model";

/** Backfills the catalogue slug needed for the optional post-purchase care suggestion. */
const run = async () => {
  await connectDB();
  const orders = await OrderModel.find({ "items.product": { $exists: true }, "items.productSlug": { $exists: false } }).select("items").lean();
  let changed = 0;
  for (const order of orders) {
    const ids = order.items.map((item) => item.product).filter(Boolean);
    const products = await ProductModel.find({ _id: { $in: ids } }).select("_id slug").lean();
    const slugs = new Map(products.map((product) => [product._id.toString(), product.slug]));
    const items = order.items.map((item) => ({ ...item, ...(item.product && slugs.has(item.product.toString()) ? { productSlug: slugs.get(item.product.toString()) } : {}) }));
    await OrderModel.updateOne({ _id: order._id }, { $set: { items } });
    changed += 1;
  }
  console.log(`Backfilled product slugs on ${changed} order(s).`);
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
