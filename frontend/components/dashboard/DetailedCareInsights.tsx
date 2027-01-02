"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { addCalendarDays, localDateKey, startOfWeek } from "../../lib/care";
import { plantService } from "../../services/dashboard.service";
import { careInsightsService } from "../../services/care-insights.service";
import { CareActivitySummary } from "../../types/care-insights.types";
import { Plant } from "../../types/dashboard.types";
import Button from "../common/Button";

type Period = "week" | "month";
const rangeFor = (period: Period, now = new Date()) => {
  if (period === "week") { const start = startOfWeek(now); return { from: localDateKey(start), to: localDateKey(addCalendarDays(start, 6)) }; }
  return { from: localDateKey(new Date(now.getFullYear(), now.getMonth(), 1)), to: localDateKey(new Date(now.getFullYear(), now.getMonth() + 1, 0)) };
};
const dayLabel = (date: string, period: Period) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, period === "week" ? { weekday: "short" } : { month: "short", day: "numeric" });
const displayName = (plant?: Plant) => plant?.nickname?.trim() || plant?.name || "Plant";

export default function DetailedCareInsights({ token }: { token: string }) {
  const [period, setPeriod] = useState<Period>("week");
  const [summary, setSummary] = useState<CareActivitySummary | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const timezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);

  useEffect(() => {
    const controller = new AbortController();
    const range = rangeFor(period);
    Promise.all([careInsightsService.getSummary(token, range.from, range.to, timezone, controller.signal), plantService.getPlants(token, controller.signal)])
      .then(([nextSummary, nextPlants]) => { if (!controller.signal.aborted) { setSummary(nextSummary); setPlants(nextPlants); } })
      .catch((reason: Error) => { if (!controller.signal.aborted) setError(reason.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [period, timezone, token]);

  const byDate = summary?.byDate ?? [];
  const maxDay = Math.max(1, ...byDate.map((item) => item.total));
  const plantMap = new Map(plants.map((plant) => [plant._id, plant]));
  const now = new Date();
  const days = period === "week" ? Array.from({ length: 7 }, (_, index) => localDateKey(addCalendarDays(startOfWeek(now), index))) : Array.from({ length: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() }, (_, index) => localDateKey(new Date(now.getFullYear(), now.getMonth(), index + 1)));
  const dayMap = new Map(byDate.map((item) => [item.date, item]));
  const activities = summary?.total ?? 0;

  if (loading || isPending) return <main className="shell py-12" role="status"><div className="h-10 w-64 animate-pulse rounded bg-tint" /><div className="mt-8 h-64 animate-pulse rounded-lg bg-tint" /><span className="sr-only">Loading care insights</span></main>;
  if (error) return <main className="shell py-12"><Link href="/dashboard" className="text-sm font-semibold text-forest underline underline-offset-4">← Back to dashboard</Link><div role="alert" className="mt-8 rounded-lg border border-line bg-surface p-8"><h1 className="font-display text-3xl text-forest">Care insights unavailable</h1><p className="mt-2 text-muted">We could not load your recorded care activities. Please try again.</p><Button className="mt-5" onClick={() => setPeriod(period)}>Try again</Button></div></main>;
  if (!summary || plants.length === 0) return <main className="shell py-12"><Link href="/dashboard" className="text-sm font-semibold text-forest underline underline-offset-4">← Back to dashboard</Link><div className="mt-8 rounded-lg border border-line bg-surface p-8 text-center"><h1 className="font-display text-3xl text-forest">Your care insights are waiting</h1><p className="mt-2 text-muted">Add a plant and complete a care activity to start building your recorded history.</p><Link href="/dashboard" className="mt-5 inline-flex h-11 items-center rounded-sm bg-solid px-6 text-sm font-semibold text-white">Back to dashboard</Link></div></main>;

  return <main className="shell pb-16 pt-8"><Link href="/dashboard" className="text-sm font-semibold text-forest underline underline-offset-4">← Back to dashboard</Link><div className="mt-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">Recorded care</p><h1 className="mt-1 font-display text-4xl text-forest">Care insights</h1><p className="mt-2 max-w-xl text-muted">These insights are based on care activities you have recorded in Plantify.</p></div><div className="flex gap-2" role="group" aria-label="Insights period"><Button variant={period === "week" ? "solid" : "outline"} onClick={() => startTransition(() => setPeriod("week"))}>This week</Button><Button variant={period === "month" ? "solid" : "outline"} onClick={() => startTransition(() => setPeriod("month"))}>This month</Button></div></div>
    {activities === 0 ? <div className="mt-8 rounded-lg border border-line bg-surface p-8"><h2 className="font-display text-2xl text-forest">No recorded activities for this period</h2><p className="mt-2 text-muted">Your charts will appear after you complete a care activity in this period.</p></div> : <>
      <section aria-label="Period overview" className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Total recorded", summary.total], ["Watering", summary.byKind.water], ["Misting", summary.byKind.mist], ["Rotation", summary.byKind.rotate]].map(([label, value]) => <div key={label} className="rounded-lg border border-line bg-surface p-4"><p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</p><p className="mt-2 text-3xl font-semibold text-forest">{value}</p></div>)}</section>
      <section aria-labelledby="activity-chart-title" className="mt-8 rounded-lg border border-line bg-surface p-6"><h2 id="activity-chart-title" className="font-display text-2xl text-forest">{period === "week" ? "Weekly care activity" : "Monthly activity trend"}</h2><p className="mt-1 text-sm text-muted">Recorded activities by local calendar date ({timezone}).</p><div className="mt-6 flex min-h-52 items-end gap-2 overflow-x-auto border-b border-line pb-8">{days.map((key) => { const item = dayMap.get(key) ?? { date: key, total: 0, water: 0, mist: 0, rotate: 0 }; return <div key={key} className="flex min-w-10 flex-1 flex-col items-center justify-end gap-2" title={`${item.total} recorded activities`}><div className="flex h-40 w-full max-w-10 flex-col justify-end overflow-hidden rounded-t bg-tint"><span className="block bg-solid" style={{ height: `${(item.water / maxDay) * 100}%` }} /><span className="block bg-sage" style={{ height: `${(item.mist / maxDay) * 100}%` }} /><span className="block bg-terracotta" style={{ height: `${(item.rotate / maxDay) * 100}%` }} /></div><span className="text-[11px] text-muted">{dayLabel(key, period)}</span><span className="text-xs font-semibold text-forest">{item.total}</span></div>; })}</div><div className="mt-4 flex flex-wrap gap-4 text-xs text-muted"><span><i className="mr-1 inline-block size-2 rounded-full bg-solid" />Watering</span><span><i className="mr-1 inline-block size-2 rounded-full bg-sage" />Misting</span><span><i className="mr-1 inline-block size-2 rounded-full bg-terracotta" />Rotation</span></div></section>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]"><section aria-labelledby="breakdown-title" className="rounded-lg border border-line bg-surface p-6"><h2 id="breakdown-title" className="font-display text-2xl text-forest">Activity breakdown</h2><div className="mt-5 space-y-4">{([["Watering", summary.byKind.water, "bg-solid"], ["Misting", summary.byKind.mist, "bg-sage"], ["Rotation", summary.byKind.rotate, "bg-terracotta"]] as const).map(([label, count, colour]) => <div key={label}><div className="mb-1 flex justify-between text-sm"><span className="text-forest">{label}</span><strong className="text-forest">{count}</strong></div><div className="h-2 rounded-full bg-tint"><span className={`block h-full rounded-full ${colour}`} style={{ width: `${activities ? (count / activities) * 100 : 0}%` }} /></div></div>)}</div></section><section aria-labelledby="plants-insights-title" className="rounded-lg border border-line bg-surface p-6"><h2 id="plants-insights-title" className="font-display text-2xl text-forest">Activity by plant</h2><p className="mt-1 text-xs text-muted">Recorded activities in the selected period.</p><ul className="mt-4 divide-y divide-line">{summary.byPlant.length === 0 ? <li className="py-4 text-sm text-muted">No plant activity was recorded in this period.</li> : summary.byPlant.map((item) => <li key={item.plantId} className="flex items-center justify-between gap-4 py-3"><div><Link href={`/dashboard/plants/${item.plantId}`} className="font-semibold text-forest underline-offset-4 hover:underline">{displayName(plantMap.get(item.plantId))}</Link><p className="text-xs text-muted">Water {item.water} · Mist {item.mist} · Rotate {item.rotate}</p></div><span className="text-sm font-semibold text-sage">{item.total} recorded</span></li>)}</ul></section></div>
      {summary.total < 3 && <p className="mt-6 text-xs text-muted">These insights are based on a small number of activities recorded since Plantify care tracking began.</p>}
    </>}</main>;
}
