// Creates a demo customer with sample plants and orders, to show the dashboard
// as designed. Run it again to reset the demo customer; nobody else is touched.
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { CONSTANTS } from "../src/config/constant";
import { connectDB } from "../src/database/mongodb";
import { OrderModel } from "../src/models/order.model";
import { PlantModel } from "../src/models/plant.model";
import { UserModel } from "../src/models/user.model";

const EMAIL = "aarav@plantify.test";
const PASSWORD = "plantify-demo";

const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000);

const seed = async () => {
  if (process.env.NODE_ENV === "production") throw new Error("The demo account must not be created in production.");
  await connectDB();

  const password = await bcrypt.hash(PASSWORD, CONSTANTS.BCRYPT_ROUNDS);
  const { _id: user } = await UserModel.findOneAndUpdate(
    { email: EMAIL },
    { $set: { fullName: "Aarav Shrestha", password } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).orFail();

  await PlantModel.deleteMany({ user });
  await PlantModel.insertMany([
    { user, name: "Monstera Deliciosa", image: "/images/monstera.jpg", room: "Living Room", light: "Bright indirect", waterMl: 250, tasks: [{ kind: "water", everyDays: 8, lastDoneAt: daysFromNow(-8) }] },
    { user, name: "Snake Plant", image: "/images/snake-plant.jpg", room: "Study Desk", light: "Low light", waterMl: 150, tasks: [{ kind: "water", everyDays: 14, lastDoneAt: daysFromNow(-5) }, { kind: "rotate", everyDays: 14, lastDoneAt: daysFromNow(-14) }] },
    { user, name: "Peace Lily", image: "/images/peace-lily.jpg", room: "Bedroom", light: "Filtered sun", waterMl: 200, tasks: [{ kind: "water", everyDays: 7, lastDoneAt: daysFromNow(-4) }] },
    { user, name: "Areca Palm", image: "/images/areca-palm.jpg", room: "Balcony Corner", light: "Morning sun", waterMl: 300, tasks: [{ kind: "water", everyDays: 7, lastDoneAt: daysFromNow(-2) }, { kind: "mist", everyDays: 3, lastDoneAt: daysFromNow(0) }] },
  ]);

  const shared = {
    user,
    paymentMethod: "cash-on-delivery" as const,
    address: { fullName: "Aarav Shrestha", email: EMAIL, phone: "9800000000", city: "Lalitpur", location: "Jhamsikhel", street: "Jhamsikhel Road" },
  };
  await OrderModel.deleteMany({ user });
  await OrderModel.insertMany([
    { ...shared, number: "DEMO-1002", requestId: "demo-request-1002", items: [{ name: "Two-tone Stone Planter", image: "/images/stone-planter.jpg", price: 850, quantity: 1 }], subtotal: 850, deliveryCharge: 100, total: 950, status: "in-transit", placedAt: daysFromNow(-2), estimatedDelivery: daysFromNow(2) },
    { ...shared, number: "DEMO-1001", requestId: "demo-request-1001", items: [{ name: "Peace Lily", image: "/images/peace-lily.jpg", price: 950, quantity: 1 }, { name: "Terracotta Pot", image: "/images/terracotta-pot.jpg", price: 400, quantity: 1 }], subtotal: 1350, deliveryCharge: 100, total: 1450, status: "delivered", placedAt: daysFromNow(-20) },
  ]);

  console.log(`Demo account ready. Email: ${EMAIL}  Password: ${PASSWORD}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
