// Works out each product's sales from the orders in the database. Only reads
// orders, and only changes the sales count of products. Safe to run again.
import mongoose from "mongoose";
import { connectDB } from "../src/database/mongodb";
import { OrderRepository } from "../src/repositories/order.repository";
import { ProductRepository } from "../src/repositories/product.repository";

const recount = async () => {
  await connectDB();
  const counts = await OrderRepository.unitsSold();
  const products = await ProductRepository.replaceSales(counts);
  const units = [...counts.values()].reduce((sum, count) => sum + count, 0);
  console.log(`Recounted ${products} products from real orders. Units sold: ${units}.`);
};

recount()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
