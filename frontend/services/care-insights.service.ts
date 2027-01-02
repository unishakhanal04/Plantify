import { apiFetch } from "./api-client";
import { CareActivitySummary } from "../types/care-insights.types";

export const careInsightsService = {
  getSummary: (token: string, from: string, to: string, timezone: string, signal?: AbortSignal) => {
    const params = new URLSearchParams({ from, to, timezone });
    return apiFetch<CareActivitySummary>(`/api/v1/care-activities/summary?${params}`, { token, signal });
  },
};
