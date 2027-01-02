import { HttpException } from "../exceptions/http-exception";
import { CareActivitySummaryRepository } from "../repositories/care-activity-summary.repository";
import { CareActivitySummary } from "../types/care-activity.type";
import { isValidDateOnly, isValidTimeZone, localMidnightToUtc } from "../utils/timezone.util";

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 366;

export const CareActivityService = {
  async getSummary(userId: string, fromRaw: string, toRaw: string, timezone = "UTC"): Promise<CareActivitySummary> {
    if (!DATE_ONLY.test(fromRaw) || !DATE_ONLY.test(toRaw) || !isValidDateOnly(fromRaw) || !isValidDateOnly(toRaw)) throw new HttpException(400, "from and to must use valid YYYY-MM-DD dates.");
    if (!isValidTimeZone(timezone)) throw new HttpException(400, "timezone must be a valid IANA timezone.");
    const from = localMidnightToUtc(fromRaw, timezone);
    const nextDate = new Date(`${toRaw}T12:00:00.000Z`); nextDate.setUTCDate(nextDate.getUTCDate() + 1);
    const nextKey = nextDate.toISOString().slice(0, 10);
    const exclusive = localMidnightToUtc(nextKey, timezone);
    if (from > exclusive || fromRaw > toRaw) throw new HttpException(400, "Enter a valid date range.");
    if ((Date.parse(`${nextKey}T00:00:00Z`) - Date.parse(`${fromRaw}T00:00:00Z`)) / 86_400_000 > MAX_RANGE_DAYS + 1) throw new HttpException(400, `The date range cannot exceed ${MAX_RANGE_DAYS} days.`);
    return CareActivitySummaryRepository.summarize(userId, from, exclusive, fromRaw, toRaw, timezone);
  },
};
