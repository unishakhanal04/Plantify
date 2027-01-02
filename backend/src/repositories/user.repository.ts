import { UserModel } from "../models/user.model";
import { RegisterDTO } from "../types/user.type";
import { escapeRegex } from "../utils/mongo.util";

export const UserRepository = {
  async findByEmail(email: string) {
    return await UserModel.findOne({ email });
  },

  async findById(id: string) {
    return await UserModel.findById(id);
  },

  /** Replaces any earlier token, so only the newest link works. */
  async saveResetToken(id: string, resetTokenHash: string, resetTokenExpiresAt: Date) {
    await UserModel.updateOne({ _id: id }, { $set: { resetTokenHash, resetTokenExpiresAt } });
  },

  async hasValidResetToken(resetTokenHash: string) {
    return Boolean(await UserModel.exists({ resetTokenHash, resetTokenExpiresAt: { $gt: new Date() } }));
  },

  /** Uses up the token and saves the password in one step, so a link cannot work twice. */
  async resetPassword(resetTokenHash: string, password: string) {
    return await UserModel.findOneAndUpdate(
      { resetTokenHash, resetTokenExpiresAt: { $gt: new Date() } },
      { $set: { password }, $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 }, $inc: { tokenVersion: 1 } },
      { returnDocument: "after" }
    );
  },

  async countCustomers() {
    return await UserModel.countDocuments({ role: "user" });
  },

  async findCustomers({ search, page, limit }: { search?: string; page: number; limit: number }) {
    const query: Record<string, unknown> = { role: "user" };
    if (search) {
      const pattern = { $regex: escapeRegex(search), $options: "i" };
      query.$or = [{ fullName: pattern }, { email: pattern }];
    }
    const [items, total] = await Promise.all([
      UserModel.find(query).select("fullName email role careNotes createdAt").sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      UserModel.countDocuments(query),
    ]);
    return { items, total };
  },

  async create({ dateOfBirth, ...data }: RegisterDTO) {
    return await UserModel.create({ ...data, ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }) });
  },
};
