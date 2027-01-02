import { isValidObjectId } from "mongoose";
import { HttpException } from "../exceptions/http-exception";
import { PlantRepository } from "../repositories/plant.repository";
import { CareActivityRepository } from "../repositories/care-activity.repository";
import { ProductRepository } from "../repositories/product.repository";
import { NotificationService } from "./notification.services";
import { CareKind, CreatePlantDTO, ICareTask, UpdatePlantDTO } from "../types/plant.type";

const MAX_PLANTS = 100;
const MIST_EVERY_DAYS = 3;
const ROTATE_EVERY_DAYS = 14;

const assertId = (id: string) => {
  if (!isValidObjectId(id)) throw new HttpException(404, "Plant not found");
};

export const PlantService = {
  getPlants: (userId: string) => PlantRepository.findByUser(userId),

  async getPlant(userId: string, id: string) {
    assertId(id);
    const plant = await PlantRepository.findByIdForUser(userId, id);
    if (!plant) throw new HttpException(404, "Plant not found");
    return plant;
  },

  async addPlant(userId: string, dto: CreatePlantDTO) {
    if ((await PlantRepository.countByUser(userId)) >= MAX_PLANTS) {
      throw new HttpException(400, `You can keep up to ${MAX_PLANTS} plants here.`);
    }
    const product = dto.productSlug ? await ProductRepository.findBySlug(dto.productSlug) : null;
    const tasks: ICareTask[] = [{ kind: "water", everyDays: dto.waterEveryDays, lastDoneAt: dto.lastWateredAt }];
    if (dto.mist) tasks.push({ kind: "mist", everyDays: MIST_EVERY_DAYS });
    if (dto.rotate) tasks.push({ kind: "rotate", everyDays: ROTATE_EVERY_DAYS });

    const { name, room, light, waterMl } = dto;
    return PlantRepository.create(userId, { name, room, light, waterMl, image: product?.image, productSlug: dto.productSlug, nickname: dto.nickname, tasks });
  },

  async updatePlant(userId: string, id: string, dto: UpdatePlantDTO) {
    assertId(id);
    const current = await PlantRepository.findByIdForUser(userId, id);
    if (!current) throw new HttpException(404, "Plant not found");
    const product = dto.productSlug ? await ProductRepository.findBySlug(dto.productSlug) : null;
    const tasks: ICareTask[] = [{ kind: "water", everyDays: dto.waterEveryDays, lastDoneAt: dto.lastWateredAt }];
    if (dto.mist) tasks.push({ kind: "mist", everyDays: MIST_EVERY_DAYS });
    if (dto.rotate) tasks.push({ kind: "rotate", everyDays: ROTATE_EVERY_DAYS });
    const updated = await PlantRepository.update(userId, id, {
      name: dto.name,
      nickname: dto.nickname,
      room: dto.room,
      light: dto.light,
      waterMl: dto.waterMl,
      productSlug: dto.productSlug,
      image: product?.image ?? current.image,
      tasks,
    });
    if (!updated) throw new HttpException(404, "Plant not found");
    return updated;
  },

  async markCareDone(userId: string, id: string, kind: CareKind) {
    assertId(id);
    const current = await PlantRepository.findByIdForUser(userId, id);
    if (!current) throw new HttpException(404, "Plant not found");
    const task = current.tasks.find((item) => item.kind === kind);
    if (!task) throw new HttpException(400, "That care task is not enabled for this plant.");
    const plant = await PlantRepository.markCareDone(userId, id, kind);
    if (!plant) throw new HttpException(404, "Plant not found");
    // Keep the existing schedule field for fast dashboard calculations and append
    // an immutable event for the plant's care history.
    // A double click or a retried request should not create two history rows.
    if (!(await CareActivityRepository.existsRecently(userId, id, kind))) {
      await CareActivityRepository.create(userId, id, kind, kind === "water" ? current.waterMl : undefined);
    }
    await NotificationService.removeCareReminder(userId, id, kind);
    return plant;
  },

  async getCareHistory(userId: string, id: string) {
    assertId(id);
    if (!(await PlantRepository.findByIdForUser(userId, id))) throw new HttpException(404, "Plant not found");
    return CareActivityRepository.findByPlant(userId, id);
  },

  async removePlant(userId: string, id: string) {
    assertId(id);
    if (!(await PlantRepository.remove(userId, id))) throw new HttpException(404, "Plant not found");
  },
};
