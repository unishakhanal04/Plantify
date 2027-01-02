import { NextFunction, Response } from "express";
import { HttpException } from "../exceptions/http-exception";
import { AuthRequest } from "../middlewares/authorized.middleware";
import { sendSuccess } from "../utils/apihelper.util";

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

export const identifyPlant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const apiKey = process.env.PLANT_ID_API_KEY;
    if (!apiKey) throw new HttpException(503, "Photo identification is not configured yet. Search for your plant or enter it manually.");
    const contentType = String(req.headers["content-type"] ?? "");
    if (!contentType.startsWith("image/")) throw new HttpException(400, "Upload a plant image.");
    const image = Buffer.isBuffer(req.body) ? req.body : Buffer.from([]);
    if (image.length === 0 || image.length > MAX_IMAGE_BYTES) throw new HttpException(400, "Use an image smaller than 6 MB.");
    const response = await fetch("https://api.plant.id/v3/identification", {
      method: "POST",
      headers: { "Api-Key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ images: [`data:${contentType};base64,${image.toString("base64")}`], similar_images: false, classification_level: "species" }),
    });
    const result = (await response.json().catch(() => null)) as { suggestions?: { name?: string; probability?: number }[]; message?: string } | null;
    if (!response.ok || !result?.suggestions) throw new HttpException(502, "We could not identify that photo. Try another image or enter the plant manually.");
    sendSuccess(res, { candidates: result.suggestions.slice(0, 5).map((item) => ({ name: item.name ?? "Unknown plant", confidence: Math.round((item.probability ?? 0) * 100) })) }, "Photo analysed.");
  } catch (error) {
    next(error);
  }
};
