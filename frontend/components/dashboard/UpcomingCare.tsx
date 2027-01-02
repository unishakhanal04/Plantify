import Link from "next/link";
import { addCalendarDays, calendarEntries, displayPlantName, localDateKey } from "../../lib/care";
import { Plant } from "../../types/dashboard.types";

export default function UpcomingCare({ plants }: { plants: Plant[] }) {
  const today = new Date();
  const entries = calendarEntries(plants, addCalendarDays(today, 1), addCalendarDays(today, 14), today).filter((entry) => entry.status === "upcoming");
  const tomorrowKey = localDateKey(addCalendarDays(today, 1));
  const weekEnd = addCalendarDays(today, 7);
  const groups = [
    { title: "Tomorrow", items: entries.filter((entry) => localDateKey(entry.date) === tomorrowKey) },
    { title: "Later This Week", items: entries.filter((entry) => entry.date > addCalendarDays(today, 1) && entry.date <= weekEnd) },
    { title: "Next Week", items: entries.filter((entry) => entry.date > weekEnd) },
  ].map((group) => ({ ...group, items: group.items.slice(0, 4) })).filter((group) => group.items.length > 0);
  return <section aria-labelledby="upcoming-care-title" className="scroll-mt-28 rounded-lg border border-line bg-surface p-6 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)]"><div className="mb-4 flex items-baseline justify-between gap-4"><h2 id="upcoming-care-title" className="font-display text-2xl text-forest">Upcoming Care</h2><Link href="/dashboard/care-calendar" className="text-xs font-semibold text-forest underline underline-offset-4">Full calendar</Link></div>{groups.length === 0 ? <p className="rounded-md bg-tint/60 px-4 py-4 text-sm text-muted">Your next reminders will appear here after today&apos;s care is complete.</p> : <div className="space-y-5">{groups.map((group) => <div key={group.title}><h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-sage">{group.title}</h3><ul className="grid gap-2 sm:grid-cols-2">{group.items.map((entry) => <li key={entry.id} className="rounded-md border border-line bg-page px-4 py-3"><Link href={`/dashboard/plants/${entry.plant._id}`} className="block hover:text-forest"><p className="text-sm font-semibold text-forest">{entry.kind === "water" ? "Water" : entry.kind === "mist" ? "Mist" : "Rotate"} {displayPlantName(entry.plant)}</p>{entry.plant.nickname && <p className="text-xs text-muted">{entry.plant.name}</p>}<p className="mt-1 text-xs text-muted">{entry.date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · {entry.plant.room} · {entry.kind === "water" ? `${entry.plant.waterMl} ml` : entry.kind === "mist" ? "Humidity reminder" : "Even growth"}</p></Link></li>)}</ul></div>)}</div>}</section>;
}
