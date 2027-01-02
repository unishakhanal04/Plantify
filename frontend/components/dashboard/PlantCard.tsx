import Image from "../common/ProductImage";
import { agoText, daysSince, displayPlantName, dueInDays, waterTask } from "../../lib/care";
import { Plant } from "../../types/dashboard.types";
import { buttonClass } from "../common/Button";
import Icon from "../common/Icon";
import Link from "next/link";

interface PlantCardProps {
  plant: Plant;
  busy: boolean;
  onWater: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onHistory: () => void;
}

export default function PlantCard({ plant, busy, onWater, onEdit, onRemove, onHistory }: PlantCardProps) {
  const displayName = displayPlantName(plant);
  const task = waterTask(plant);
  const dueIn = task ? dueInDays(task) : 1;
  const due = dueIn <= 0;
  const label = due
    ? `${dueIn < 0 ? "Water overdue" : "Water today"} · ${plant.waterMl}ml`
    : `Water again in ${dueIn} ${dueIn === 1 ? "day" : "days"}`;

  return (
    <li className="group relative flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-5 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)] transition-shadow hover:shadow-[0_12px_28px_-20px_rgb(48_43_61_/_0.55)]">
      <div className="flex gap-4">
        <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-sm bg-tint text-forest">
          {plant.image ? <Image src={plant.image} alt={`${plant.name} in ${plant.room}`} fill sizes="80px" className="object-cover" /> : <Icon name="leaf" className="size-8" />}
        </div>
        <div className="min-w-0">
          <h3 className="truncate pr-7 font-semibold text-forest">{displayName}</h3>
          {plant.nickname && <p className="truncate text-xs text-muted">{plant.name}</p>}
          <p className="truncate text-[13px] text-muted">
            {plant.room} · {plant.light}
          </p>
          <span className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${due ? "text-danger" : "text-sage"}`}>
            <Icon name="drop" className="size-3.5" />
            {label}
          </span>
        </div>
      </div>
      <div className="flex min-h-8 items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
        <p>{task?.lastDoneAt && `Last watered ${agoText(daysSince(task.lastDoneAt))}`}</p>
        <button type="button" onClick={onHistory} className="font-semibold text-forest underline underline-offset-4 hover:text-sage">Care history</button>
        {due ? (
            <button type="button" disabled={busy} onClick={onWater} aria-label={`Mark ${displayName} watered`} className={buttonClass("solid", "!h-8 shrink-0 px-4 !text-xs")}>
            Mark Watered
          </button>
        ) : (
          <p className="font-medium text-forest">On schedule</p>
        )}
      </div>
      <button type="button" disabled={busy} onClick={onEdit} className="absolute right-10 top-2 rounded px-2 py-1 text-xs font-semibold text-forest opacity-70 hover:bg-tint hover:opacity-100 focus-visible:opacity-100">
        Edit
      </button>
      <Link href={`/dashboard/plants/${plant._id}`} className="absolute left-5 top-2 rounded px-2 py-1 text-xs font-semibold text-forest underline underline-offset-4 hover:bg-tint">View Details</Link>
      <button type="button" disabled={busy} onClick={onRemove} aria-label={`Remove ${plant.name} from My Plants`} title="Remove from My Plants" className="absolute right-2 top-2 grid size-8 place-items-center rounded-full text-muted opacity-60 hover:bg-tint hover:text-forest hover:opacity-100 focus-visible:opacity-100">
        <Icon name="close" className="size-4" />
      </button>
    </li>
  );
}
