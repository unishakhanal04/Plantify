import mongoose, { HydratedDocument, Schema } from "mongoose";
import { IUser, LIGHT_PREFERENCES, PLANT_INTERESTS } from "../types/user.type";

export type IUserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    dateOfBirth: { type: Date },
    careNotes: { type: Boolean, default: false },
    plantInterests: { type: [{ type: String, enum: PLANT_INTERESTS }], default: [], validate: [(values: string[]) => values.length <= 4, "Choose up to four plant interests."] },
    preferredLight: { type: String, enum: LIGHT_PREFERENCES },
    petFriendlyOnly: { type: Boolean, default: false },
    careReminders: { type: Boolean, default: false },
    orderNotifications: { type: Boolean, default: true },
    role: { type: String, enum: ["user", "admin"], default: "user", required: true },
    tokenVersion: { type: Number, default: 0 },
    resetTokenHash: { type: String, select: false, index: { sparse: true } },
    resetTokenExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>("User", userSchema);
