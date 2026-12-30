import Image from "../common/ProductImage";
import { agoText, daysSince, dueInDays, waterTask } from "../../lib/care";
import { Plant } from "../../types/dashboard.types";
import { buttonClass } from "../common/Button";
import Icon from "../common/Icon";

interface PlantCardProps {
  plant: Plant;
  busy: boolean;
  onWater: () => void;
  onRemove: () => void;
}

export default function PlantCard({ plant, busy, onWater, onRemove }: PlantCardProps) {
  const task = waterTask(plant);
  const dueIn = task ? dueInDays(task) : 1;
  const due = dueIn <= 0;
  const label = due
    ? `${dueIn < 0 ? "Water overdue" : "Water today"} · ${plant.waterMl}ml`
    : `Next watering in ${dueIn} ${dueIn === 1 ? "day" : "days"}`;

  return (
    <li className="group relative flex flex-col justify-between gap-4 rounded-lg bg-surface p-4">
      <div className="flex gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-sm bg-tint text-forest">
          {plant.image ? <Image src={plant.image} alt="" fill sizes="80px" className="object-cover" /> : <Icon name="leaf" className="size-8" />}
        </div>
        <div className="min-w-0">
          <h3 className="truncate pr-7 font-semibold text-forest">{plant.name}</h3>
          <p className="truncate text-[13px] text-muted">
            {plant.room} · {plant.light}
          </p>
          <span className={`mt-1 inline-block rounded-full px-2.5 text-xs font-medium leading-6 ${due ? "bg-terracotta/25 text-danger" : "bg-tint text-forest"}`}>{label}</span>
        </div>
      </div>
      <div className="flex min-h-8 items-center justify-between gap-3 text-xs text-muted">
        <p>{task?.lastDoneAt && `Last watered ${agoText(daysSince(task.lastDoneAt))}`}</p>
        {due ? (
          <button type="button" disabled={busy} onClick={onWater} aria-label={`Mark ${plant.name} watered`} className={buttonClass("solid", "!h-8 shrink-0 px-4 !text-xs")}>
            Mark Watered
          </button>
        ) : (
          <p className="font-medium text-forest">On schedule</p>
        )}
      </div>
      <button type="button" disabled={busy} onClick={onRemove} aria-label={`Remove ${plant.name}`} className="absolute right-2 top-2 grid size-8 place-items-center rounded-full text-muted opacity-60 hover:bg-tint hover:text-forest hover:opacity-100">
        <Icon name="close" className="size-4" />
      </button>
    </li>
  );
}
