import Link from "next/link";
import { careSummary } from "../../lib/care";
import { Plant } from "../../types/dashboard.types";

export default function CareSummary({ plants }: { plants: Plant[] }) {
  const summary = careSummary(plants);
  const cards = [
    ["Overdue", summary.overdue, "text-danger", "/dashboard/care-calendar"],
    ["Due Today", summary.dueToday, "text-forest", "/dashboard/care-calendar"],
    ["Upcoming", summary.upcoming, "text-sage", "/dashboard/care-calendar"],
    ["Completed Today", summary.completedToday, "text-sage", "/dashboard/care-calendar"],
  ] as const;
  return <section aria-labelledby="care-summary-title" className="mt-8"><div className="mb-3 flex items-baseline justify-between gap-4"><h2 id="care-summary-title" className="font-display text-2xl text-forest">Care summary</h2><Link href="/dashboard/care-calendar" className="text-sm font-semibold text-forest underline underline-offset-4">Open calendar</Link></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map(([label, count, colour, href]) => <Link key={label} href={href} className="rounded-lg border border-line bg-surface p-4 transition-colors hover:border-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid"><p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</p><p className={`mt-2 text-3xl font-semibold ${colour}`}>{count}</p></Link>)}</div></section>;
}
