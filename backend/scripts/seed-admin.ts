// Creates the admin account, or resets its password and role if it exists.
// The password is simple on purpose for a local demo, so it is refused in
// production unless ADMIN_EMAIL and ADMIN_PASSWORD are set.
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { CONSTANTS } from "../src/config/constant";
import { connectDB } from "../src/database/mongodb";
import { UserModel } from "../src/models/user.model";

const { ADMIN_EMAIL, ADMIN_PASSWORD, NODE_ENV } = process.env;
const email = (ADMIN_EMAIL || "admin@gmail.com").trim().toLowerCase();
const password = ADMIN_PASSWORD || "admin123";

const seed = async () => {
  if (NODE_ENV === "production" && !(ADMIN_EMAIL && ADMIN_PASSWORD)) {
    throw new Error("Set ADMIN_EMAIL and a strong ADMIN_PASSWORD before creating an admin in production.");
  }
  await connectDB();
  await UserModel.updateOne(
    { email },
    { $set: { password: await bcrypt.hash(password, CONSTANTS.BCRYPT_ROUNDS), role: "admin" }, $setOnInsert: { fullName: "Plantify Admin" } },
    { upsert: true }
  );
  console.log(`Admin account ready: ${email}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
