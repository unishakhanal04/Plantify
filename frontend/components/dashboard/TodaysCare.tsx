import { careText, TodayTask } from "../../lib/care";
import { formatDate } from "../../lib/format";
import { CareKind } from "../../types/dashboard.types";

interface TodaysCareProps {
  hasPlants: boolean;
  tasks: TodayTask[];
  busy: string | null;
  onDone: (plantId: string, kind: CareKind) => void;
}

export default function TodaysCare({ hasPlants, tasks, busy, onDone }: TodaysCareProps) {
  return (
    <section id="care" aria-labelledby="care-title" className="rounded-lg bg-surface p-6">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="care-title" className="font-display text-2xl text-forest">
          Today&apos;s Care
        </h2>
        <p className="text-xs text-muted">{formatDate(new Date().toISOString(), false)}</p>
      </div>
      {tasks.length === 0 ? (
        <p className="text-muted">{hasPlants ? "Nothing to do today. Your plants are happy." : "Care reminders will appear here once you add a plant."}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map(({ plant, kind, done }) => (
            <li key={`${plant._id}-${kind}`}>
              <label className={`flex items-start gap-3 rounded-sm bg-page p-3 ${done ? "" : "cursor-pointer"}`}>
                <input type="checkbox" checked={done} disabled={done || busy !== null} onChange={() => onDone(plant._id, kind)} className="mt-0.5 size-4 shrink-0 accent-solid" />
                <span className="min-w-0">
                  <span className={`block text-sm font-semibold leading-5 text-forest ${done ? "line-through opacity-70" : ""}`}>{careText[kind].title(plant.name)}</span>
                  <span className="block text-xs leading-5 text-muted">{done ? "Done today" : careText[kind].detail(plant)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
