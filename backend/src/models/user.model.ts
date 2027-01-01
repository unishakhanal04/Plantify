import mongoose, { HydratedDocument, Schema } from "mongoose";
import { IUser } from "../types/user.type";

export type IUserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    dateOfBirth: { type: Date },
    careNotes: { type: Boolean, default: false },
    role: { type: String, enum: ["user", "admin"], default: "user", required: true },
    tokenVersion: { type: Number, default: 0 },
    resetTokenHash: { type: String, select: false, index: { sparse: true } },
    resetTokenExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>("User", userSchema);
