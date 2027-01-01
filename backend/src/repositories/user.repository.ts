import { UserModel } from "../models/user.model";
import { RegisterDTO } from "../types/user.type";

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

  async create({ dateOfBirth, ...data }: RegisterDTO) {
    return await UserModel.create({ ...data, ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }) });
  },
};
