import { careText, displayPlantName, taskStatus, TodayTask } from "../../lib/care";
import { formatDate } from "../../lib/format";
import { CareKind } from "../../types/dashboard.types";
import Icon from "../common/Icon";
import Image from "../common/ProductImage";
import Link from "next/link";

interface TodaysCareProps {
  hasPlants: boolean;
  tasks: TodayTask[];
  busy: string | null;
  onDone: (plantId: string, kind: CareKind) => void;
}

export default function TodaysCare({ hasPlants, tasks, busy, onDone }: TodaysCareProps) {
  return (
    <section id="care" aria-labelledby="care-title" className="scroll-mt-28 rounded-lg border border-line bg-surface p-6 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)]">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3"><h2 id="care-title" className="font-display text-2xl text-forest">Today&apos;s Care</h2><Link href="/dashboard/care-calendar" className="text-xs font-semibold text-forest underline underline-offset-4">Calendar</Link></div>
        <p className="text-xs text-muted">{formatDate(new Date().toISOString(), false)}</p>
      </div>
      {tasks.length === 0 ? (
        <div className="flex items-center gap-3 rounded-md bg-tint/60 px-4 py-4 text-sm text-muted">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-forest" aria-hidden="true">
            <Icon name={hasPlants ? "check" : "leaf"} className="size-4" />
          </span>
          <p>{hasPlants ? "You're all caught up. Your plants are happy." : "Care reminders will appear here once you add a plant."}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map(({ plant, kind, done }) => (
            <li key={`${plant._id}-${kind}`}>
              <label className={`flex min-h-16 items-start gap-3 rounded-sm border p-3 transition-colors ${done ? "border-line bg-tint/60" : "cursor-pointer border-transparent bg-page hover:border-line hover:bg-tint/40"}`}>
                <input type="checkbox" checked={done} disabled={done || busy === `${plant._id}:${kind}`} aria-busy={busy === `${plant._id}:${kind}`} onChange={() => onDone(plant._id, kind)} className="mt-0.5 size-4 shrink-0 accent-solid" />
                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded bg-tint text-forest">{plant.image ? <Image src={plant.image} alt="" fill sizes="48px" className="object-cover" /> : <Icon name="leaf" className="size-5" />}</span>
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold leading-5 text-forest ${done ? "line-through opacity-70" : ""}`}>{careText[kind].title(displayPlantName(plant))}</span>
                  {plant.nickname && <span className="block text-xs text-muted">{plant.name}</span>}
                  <span className="block text-xs leading-5 text-muted">{done ? "Done today" : `${careText[kind].detail(plant)} · ${plant.room}`}</span>
                  <span className={`mt-1 block text-xs font-semibold ${done ? "text-sage" : taskStatus(plant.tasks.find((task) => task.kind === kind) ?? { kind, everyDays: 1 }) === "overdue" ? "text-danger" : "text-forest"}`}>{done ? "Completed" : taskStatus(plant.tasks.find((task) => task.kind === kind) ?? { kind, everyDays: 1 }) === "overdue" ? "Overdue" : "Due Today"}{kind === "water" && !done ? ` · ${plant.waterMl} ml` : ""}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
