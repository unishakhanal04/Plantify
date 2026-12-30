import { isValidObjectId } from "mongoose";
import { HttpException } from "../exceptions/http-exception";
import { PlantRepository } from "../repositories/plant.repository";
import { ProductRepository } from "../repositories/product.repository";
import { CareKind, CreatePlantDTO, ICareTask } from "../types/plant.type";

const MAX_PLANTS = 100;
const MIST_EVERY_DAYS = 3;
const ROTATE_EVERY_DAYS = 14;

const assertId = (id: string) => {
  if (!isValidObjectId(id)) throw new HttpException(404, "Plant not found");
};

export const PlantService = {
  getPlants: (userId: string) => PlantRepository.findByUser(userId),

  async addPlant(userId: string, dto: CreatePlantDTO) {
    if ((await PlantRepository.countByUser(userId)) >= MAX_PLANTS) {
      throw new HttpException(400, `You can keep up to ${MAX_PLANTS} plants here.`);
    }
    const product = dto.productSlug ? await ProductRepository.findBySlug(dto.productSlug) : null;
    const tasks: ICareTask[] = [{ kind: "water", everyDays: dto.waterEveryDays, lastDoneAt: dto.lastWateredAt }];
    if (dto.mist) tasks.push({ kind: "mist", everyDays: MIST_EVERY_DAYS });
    if (dto.rotate) tasks.push({ kind: "rotate", everyDays: ROTATE_EVERY_DAYS });

    const { name, room, light, waterMl } = dto;
    return PlantRepository.create(userId, { name, room, light, waterMl, image: product?.image, tasks });
  },

  async markCareDone(userId: string, id: string, kind: CareKind) {
    assertId(id);
    const plant = await PlantRepository.markCareDone(userId, id, kind);
    if (!plant) throw new HttpException(404, "Plant not found");
    return plant;
  },

  async removePlant(userId: string, id: string) {
    assertId(id);
    if (!(await PlantRepository.remove(userId, id))) throw new HttpException(404, "Plant not found");
  },
};
