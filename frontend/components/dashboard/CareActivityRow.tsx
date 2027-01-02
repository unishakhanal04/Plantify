import Link from "next/link";
import { careText, displayPlantName, CalendarEntry } from "../../lib/care";
import { CareKind } from "../../types/dashboard.types";
import Button from "../common/Button";
import Icon from "../common/Icon";
import Image from "../common/ProductImage";

const labels = { overdue: "Overdue", "due-today": "Due Today", upcoming: "Upcoming", completed: "Completed" } as const;
const icons: Record<CareKind, "drop" | "sun" | "rotate"> = { water: "drop", mist: "sun", rotate: "rotate" };

export default function CareActivityRow({ entry, busy, onDone }: { entry: CalendarEntry; busy: boolean; onDone: (id: string, kind: CareKind) => void }) {
  const canComplete = entry.status === "overdue" || entry.status === "due-today";
  return <li className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-page p-3"><div className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded bg-tint text-forest">{entry.plant.image ? <Image src={entry.plant.image} alt="" fill sizes="48px" className="object-cover" /> : <Icon name="leaf" className="size-6" />}</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-forest">{careText[entry.kind].title(displayPlantName(entry.plant))}</p>{entry.plant.nickname && <p className="text-xs text-muted">{entry.plant.name}</p>}<p className="text-xs text-muted">{entry.plant.room} · {careText[entry.kind].detail(entry.plant)}</p><p className="mt-1 text-xs font-semibold text-sage">{labels[entry.status]} · {entry.date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</p></div><div className="flex items-center gap-2"><Link href={`/dashboard/plants/${entry.plant._id}`} className="text-xs font-semibold text-forest underline underline-offset-4">View plant</Link>{canComplete && <Button disabled={busy} onClick={() => onDone(entry.plant._id, entry.kind)} className="!h-9 !px-3 !text-xs"><Icon name={icons[entry.kind]} className="mr-1.5 size-3.5" />{busy ? "Saving…" : "Complete"}</Button>}</div></li>;
}
