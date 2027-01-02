"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addCalendarDays, calendarEntries, dateFromKey, localDateKey, startOfWeek } from "../../lib/care";
import { plantService } from "../../services/dashboard.service";
import { CareKind, Plant } from "../../types/dashboard.types";
import { useToast } from "../../contexts/ToastContext";
import Button from "../common/Button";
import CareActivityRow from "./CareActivityRow";

type View = "month" | "week";
const monthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

export default function CareCalendar({ token, initialPlants }: { token: string; initialPlants?: Plant[] }) {
  const toast = useToast();
  const [plants, setPlants] = useState<Plant[] | null>(initialPlants ?? null);
  const [date, setDate] = useState(() => new Date());
  const [view, setView] = useState<View>("month");
  const [selected, setSelected] = useState(() => localDateKey(new Date()));
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { if (!plants) void plantService.getPlants(token).then(setPlants).catch(() => setPlants([])); }, [plants, token]);
  const range = view === "month" ? { from: startOfWeek(monthStart(date)), to: addCalendarDays(startOfWeek(monthStart(date)), 41) } : { from: startOfWeek(date), to: addCalendarDays(startOfWeek(date), 6) };
  const entries = calendarEntries(plants ?? [], range.from, range.to);
  const byDate = new Map<string, typeof entries>(); entries.forEach((entry) => { const key = localDateKey(entry.date); byDate.set(key, [...(byDate.get(key) ?? []), entry]); });
  const selectedEntries = byDate.get(selected) ?? [];
  const days = Array.from({ length: view === "month" ? 42 : 7 }, (_, index) => addCalendarDays(range.from, index));

  const navigate = (amount: number) => {
    const next = view === "month" ? new Date(date.getFullYear(), date.getMonth() + amount, 1) : addCalendarDays(date, amount * 7);
    setDate(next); setSelected(localDateKey(view === "month" ? next : startOfWeek(next)));
  };
  const complete = async (id: string, kind: CareKind) => {
    if (busy) return; setBusy(`${id}:${kind}`);
    try { const updated = await plantService.markCareDone(token, id, kind); setPlants((current) => current?.map((plant) => plant._id === id ? updated : plant) ?? null); toast.success(kind === "water" ? `${updated.name} is watered.` : "Care marked as done."); }
    catch (reason) { toast.error((reason as Error).message); }
    finally { setBusy(null); }
  };

  if (!plants) return <div role="status" className="rounded-lg border border-line bg-surface p-8 text-sm text-muted">Loading your care calendar…</div>;
  if (plants && plants.length === 0) return <div className="rounded-lg border border-line bg-surface p-8 text-center"><h1 className="font-display text-3xl text-forest">Your care calendar is empty</h1><p className="mt-2 text-muted">Add a plant to start planning its care.</p><Link href="/dashboard" className="mt-5 inline-flex h-11 items-center rounded-sm bg-solid px-6 text-sm font-semibold text-white">Back to dashboard</Link></div>;
  return <div><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><Button variant="outline" onClick={() => navigate(-1)} aria-label="Previous period">‹</Button><h1 className="min-w-44 text-center font-display text-2xl text-forest">{view === "month" ? date.toLocaleDateString(undefined, { month: "long", year: "numeric" }) : `Week of ${range.from.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}</h1><Button variant="outline" onClick={() => navigate(1)} aria-label="Next period">›</Button></div><div className="flex gap-2"><Button variant={view === "month" ? "solid" : "outline"} onClick={() => setView("month")}>Month</Button><Button variant={view === "week" ? "solid" : "outline"} onClick={() => setView("week")}>Week</Button><Button variant="outline" onClick={() => { const today = new Date(); setDate(today); setSelected(localDateKey(today)); }}>Today</Button></div></div><p className="mb-5 text-sm text-muted">Your calendar reflects your current plant-care schedules. Changing a schedule changes future entries.</p><div className={`grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-line bg-line ${view === "week" ? "text-sm" : ""}`} role="grid" aria-label={`${view} care calendar`}>{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day} className="bg-tint px-2 py-2 text-center text-xs font-semibold text-forest" role="columnheader">{day}</div>)}{days.map((day) => { const key = localDateKey(day); const dayEntries = byDate.get(key) ?? []; const isSelected = selected === key; const isToday = key === localDateKey(new Date()); return <button type="button" key={key} onClick={() => setSelected(key)} className={`min-h-20 bg-surface p-2 text-left align-top focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid ${isSelected ? "ring-2 ring-inset ring-solid" : ""} ${isToday ? "font-bold" : ""}`} role="gridcell" aria-label={`${day.toLocaleDateString(undefined, { dateStyle: "full" })}, ${dayEntries.length} care activities`}><span className={`text-xs ${isToday ? "text-forest" : "text-muted"}`}>{day.getDate()}</span><span className="mt-1 flex flex-col gap-1">{dayEntries.slice(0, 3).map((entry) => <span key={entry.id} className={`truncate rounded px-1 py-0.5 text-[10px] ${entry.status === "completed" ? "bg-tint text-muted line-through" : entry.status === "overdue" ? "bg-terracotta/25 text-danger" : "bg-tint text-forest"}`}>{entry.kind === "water" ? "Water" : entry.kind === "mist" ? "Mist" : "Rotate"} · {displayName(entry.plant)}</span>)}{dayEntries.length > 3 && <span className="text-[10px] text-muted">+{dayEntries.length - 3} more</span>}</span></button>; })}</div><section aria-labelledby="selected-date-title" className="mt-6 rounded-lg border border-line bg-surface p-6"><h2 id="selected-date-title" className="font-display text-2xl text-forest">{dateFromKey(selected).toLocaleDateString(undefined, { dateStyle: "full" })}</h2>{selectedEntries.length === 0 ? <p className="mt-4 rounded-md bg-tint/60 p-4 text-sm text-muted">No care activities are scheduled for this date.</p> : <ul className="mt-4 space-y-3">{selectedEntries.map((entry) => <CareActivityRow key={entry.id} entry={entry} busy={busy === `${entry.plant._id}:${entry.kind}`} onDone={complete} />)}</ul>}</section></div>;
}

function displayName(plant: Plant) { return plant.nickname?.trim() || plant.name; }
