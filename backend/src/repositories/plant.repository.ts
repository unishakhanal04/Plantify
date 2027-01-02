import { PlantModel } from "../models/plant.model";
import { CareKind, ICareTask, IPlant } from "../types/plant.type";

export const PlantRepository = {
  async findByUser(user: string) {
    return await PlantModel.find({ user }).sort({ _id: 1 }).lean();
  },

  async countByUser(user: string) {
    return await PlantModel.countDocuments({ user });
  },

  async findByIdForUser(user: string, id: string) {
    return await PlantModel.findOne({ _id: id, user }).lean();
  },

  async create(user: string, data: Omit<IPlant, "user"> & { tasks: ICareTask[] }) {
    return await PlantModel.create({ ...data, user });
  },

  async update(user: string, id: string, data: Omit<IPlant, "user" | "_id"> & { tasks: ICareTask[] }) {
    return await PlantModel.findOneAndUpdate({ _id: id, user }, { $set: data }, { returnDocument: "after", runValidators: true }).lean();
  },

  async markCareDone(user: string, id: string, kind: CareKind) {
    return await PlantModel.findOneAndUpdate(
      { _id: id, user, "tasks.kind": kind },
      { $set: { "tasks.$.lastDoneAt": new Date() } },
      { returnDocument: "after" }
    ).lean();
  },

  async remove(user: string, id: string) {
    return await PlantModel.findOneAndDelete({ _id: id, user }).lean();
  },
};
