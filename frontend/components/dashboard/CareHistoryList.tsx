"use client";

import { useCallback, useEffect, useState } from "react";
import { plantService } from "../../services/dashboard.service";
import { CareActivity, Plant } from "../../types/dashboard.types";
import Icon from "../common/Icon";

const labels = { water: "Watered", mist: "Misted", rotate: "Rotated" } as const;

export default function CareHistoryList({ plant, token, refreshKey = 0 }: { plant: Plant; token: string; refreshKey?: number }) {
  const [history, setHistory] = useState<CareActivity[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    setHistory(null);
    setError(null);
    const controller = new AbortController();
    plantService.getCareHistory(token, plant._id, controller.signal).then(setHistory).catch((reason: Error) => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, [plant._id, token]);

  useEffect(() => {
    const controller = new AbortController();
    plantService.getCareHistory(token, plant._id, controller.signal).then(setHistory).catch((reason: Error) => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, [plant._id, token, refreshKey]);

  if (error) return <div className="rounded-md bg-tint p-4 text-sm text-muted" role="alert"><p>{error}</p><button type="button" onClick={load} className="mt-2 font-semibold text-forest underline underline-offset-4">Try again</button></div>;
  if (!history) return <p role="status" className="rounded-md bg-tint p-4 text-sm text-muted">Loading care history…</p>;
  if (history.length === 0) return <p className="rounded-md bg-tint p-4 text-sm text-muted">No care activities have been recorded yet. Completed care will appear here.</p>;

  return <ul className="space-y-3">{history.map((activity) => <li key={activity._id} className="flex items-center justify-between gap-4 rounded-md border border-line bg-surface px-4 py-3"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-tint text-forest"><Icon name={activity.kind === "water" ? "drop" : activity.kind === "mist" ? "sun" : "rotate"} className="size-4" /></span><div><p className="text-sm font-semibold text-forest">{labels[activity.kind]}</p><p className="text-xs text-muted">{new Date(activity.completedAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</p></div></div>{activity.kind === "water" && activity.waterMl ? <span className="text-sm font-semibold text-sage">{activity.waterMl} ml</span> : null}</li>)}</ul>;
}
