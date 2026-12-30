import { UserModel } from "../models/user.model";
import { RegisterDTO } from "../types/user.type";

export const UserRepository = {
  async findByEmail(email: string) {
    return await UserModel.findOne({ email });
  },

  async findById(id: string) {
    return await UserModel.findById(id);
  },

  async countCustomers() {
    return await UserModel.countDocuments({ role: "user" });
  },

  async create({ dateOfBirth, ...data }: RegisterDTO) {
    return await UserModel.create({ ...data, ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }) });
  },
};
