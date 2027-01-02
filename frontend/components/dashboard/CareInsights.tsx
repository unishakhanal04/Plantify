"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addCalendarDays, localDateKey, startOfWeek } from "../../lib/care";
import { careInsightsService } from "../../services/care-insights.service";
import { CareActivitySummary } from "../../types/care-insights.types";

const period = (start: Date, end: Date) => ({ from: localDateKey(start), to: localDateKey(end) });

export default function CareInsights({ token, hasPlants, refreshKey = 0 }: { token: string; hasPlants: boolean; refreshKey?: number }) {
  const [summary, setSummary] = useState<CareActivitySummary | null>(null);
  const [month, setMonth] = useState<CareActivitySummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const today = new Date(); const week = period(startOfWeek(today), addCalendarDays(startOfWeek(today), 6)); const monthStart = new Date(today.getFullYear(), today.getMonth(), 1); const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const controller = new AbortController();
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    Promise.all([careInsightsService.getSummary(token, week.from, week.to, timezone, controller.signal), careInsightsService.getSummary(token, localDateKey(monthStart), localDateKey(monthEnd), timezone, controller.signal)]).then(([weekly, monthly]) => { setSummary(weekly); setMonth(monthly); }).catch((reason: Error) => { if (!controller.signal.aborted) setError(reason.message); });
    return () => controller.abort();
  }, [refreshKey, token]);
  if (error) return <section aria-labelledby="care-insights-title" className="mt-8 rounded-lg border border-line bg-surface p-6"><h2 id="care-insights-title" className="font-display text-2xl text-forest">Recorded Care Insights</h2><p role="alert" className="mt-2 text-sm text-muted">We couldn&apos;t load your recorded care insights right now.</p></section>;
  if (!summary || !month) return <section aria-labelledby="care-insights-title" className="mt-8 rounded-lg border border-line bg-surface p-6"><h2 id="care-insights-title" className="font-display text-2xl text-forest">Recorded Care Insights</h2><p role="status" className="mt-2 text-sm text-muted">Loading recorded activities…</p></section>;
  if (!hasPlants || (summary.total === 0 && month.total === 0)) return <section aria-labelledby="care-insights-title" className="mt-8 rounded-lg border border-line bg-surface p-6"><h2 id="care-insights-title" className="font-display text-2xl text-forest">Recorded Care Insights</h2><p className="mt-2 text-sm text-muted">{hasPlants ? "Your care insights will appear after you complete a care activity." : "Add a plant to start tracking recorded care activities."}</p></section>;
  const cards = [["This week", summary.total], ["This month", month.total], ["Watering", month.byKind.water], ["Misting", month.byKind.mist], ["Rotation", month.byKind.rotate]] as const;
  return <section aria-labelledby="care-insights-title" className="mt-8 rounded-lg border border-line bg-surface p-6"><div className="flex flex-wrap items-baseline justify-between gap-3"><div><h2 id="care-insights-title" className="font-display text-2xl text-forest">Recorded Care Insights</h2><p className="mt-1 text-xs text-muted">Based on care activities recorded in Plantify.</p></div><Link href="/dashboard/care-insights" className="text-sm font-semibold text-forest underline underline-offset-4">View details</Link></div><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">{cards.map(([label, value]) => <div key={label} className="rounded-md bg-tint/60 p-3"><p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">{label}</p><p className="mt-1 text-2xl font-semibold text-forest">{value}</p></div>)}</div>{month.total < 3 && <p className="mt-4 text-xs text-muted">These insights are based on activities recorded since Plantify care tracking began.</p>}</section>;
}
