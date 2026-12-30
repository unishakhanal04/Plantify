import path from "path";
import dotenv from "dotenv";
dotenv.config({ quiet: true });

if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set in production");
}

export const CONSTANTS = {
  PORT: Number(process.env.PORT) || 5000,
  HOST: process.env.HOST || "127.0.0.1",
  MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/plantify",
  JWT_SECRET: process.env.JWT_SECRET || "development-only-secret",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  UPLOAD_DIR: path.resolve(process.env.UPLOAD_DIR || "uploads"),
  BCRYPT_ROUNDS: 10,
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
};
