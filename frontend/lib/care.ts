import { CareKind, CareTask, Plant } from "../types/dashboard.types";

const DAY = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export type CareStatus = "overdue" | "due-today" | "upcoming" | "completed";
export const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const dateFromKey = (key: string) => { const [year, month, day] = key.split("-").map(Number); return new Date(year, month - 1, day); };
export const addCalendarDays = (date: Date, amount: number) => { const next = new Date(date.getFullYear(), date.getMonth(), date.getDate()); next.setDate(next.getDate() + amount); return next; };

/** Calendar days in the visitor's own time zone, so "today" means their today. */
export const daysSince = (iso: string) => Math.round((startOfDay(new Date()) - startOfDay(new Date(iso))) / DAY);

/** 0 is due today, a negative number is overdue. A task never done yet is due today. */
export const dueInDays = (task: CareTask) => (task.lastDoneAt ? task.everyDays - daysSince(task.lastDoneAt) : 0);

export const taskNextDate = (task: CareTask, today = new Date()) => task.lastDoneAt ? addCalendarDays(new Date(task.lastDoneAt), task.everyDays) : new Date(today.getFullYear(), today.getMonth(), today.getDate());

export const isDoneToday = (task: CareTask) => task.lastDoneAt !== undefined && daysSince(task.lastDoneAt) <= 0;

export const taskStatus = (task: CareTask, today = new Date()): CareStatus => {
  if (isDoneToday(task)) return "completed";
  const nextKey = localDateKey(taskNextDate(task, today));
  const todayKey = localDateKey(today);
  return nextKey < todayKey ? "overdue" : nextKey === todayKey ? "due-today" : "upcoming";
};

export const waterTask = (plant: Plant) => plant.tasks.find((task) => task.kind === "water");
export const displayPlantName = (plant: Plant) => plant.nickname?.trim() || plant.name;

export const needsWater = (plant: Plant) => {
  const task = waterTask(plant);
  return task !== undefined && dueInDays(task) <= 0;
};

export const agoText = (days: number) => (days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`);

export const careText: Record<CareKind, { title: (name: string) => string; detail: (plant: Plant) => string }> = {
  water: { title: (name) => `Water ${name}`, detail: (plant) => `${plant.waterMl}ml, ${plant.room}` },
  mist: { title: (name) => `Mist ${name}`, detail: () => "Light misting for humidity" },
  rotate: { title: (name) => `Rotate ${name}`, detail: () => "Quarter turn for even growth" },
};

export interface TodayTask {
  plant: Plant;
  kind: CareKind;
  done: boolean;
}

/** Everything due by today, plus what was already done today. */
export const todaysCare = (plants: Plant[]): TodayTask[] =>
  plants.flatMap((plant) =>
    plant.tasks
      .filter((task) => dueInDays(task) <= 0 || isDoneToday(task))
      .map((task) => ({ plant, kind: task.kind, done: isDoneToday(task) }))
  );

export interface CalendarEntry { id: string; plant: Plant; task: CareTask; kind: CareKind; date: Date; status: CareStatus; }

/** Derives current overdue/due tasks and future occurrences without creating records. */
export const calendarEntries = (plants: Plant[], from: Date, to: Date, today = new Date()): CalendarEntry[] => {
  const entries: CalendarEntry[] = [];
  const fromKey = localDateKey(from); const toKey = localDateKey(to); const todayKey = localDateKey(today);
  const add = (plant: Plant, task: CareTask, date: Date, status: CareStatus) => { const key = localDateKey(date); if (key >= fromKey && key <= toKey) entries.push({ id: `${plant._id}-${task.kind}-${key}`, plant, task, kind: task.kind, date, status }); };
  plants.forEach((plant) => plant.tasks.forEach((task) => {
    const next = taskNextDate(task, today); const status = taskStatus(task, today);
    if (status === "overdue") { add(plant, task, next, status); return; }
    if (status === "completed") add(plant, task, new Date(today.getFullYear(), today.getMonth(), today.getDate()), status);
    let occurrence = next;
    while (localDateKey(occurrence) <= toKey) { add(plant, task, occurrence, localDateKey(occurrence) === todayKey ? "due-today" : "upcoming"); occurrence = addCalendarDays(occurrence, task.everyDays); }
  }));
  return entries.sort((a, b) => a.date.getTime() - b.date.getTime() || a.plant.name.localeCompare(b.plant.name));
};

export const careSummary = (plants: Plant[], today = new Date()) => {
  const statuses = plants.flatMap((plant) => plant.tasks.map((task) => taskStatus(task, today)));
  return { overdue: statuses.filter((status) => status === "overdue").length, dueToday: statuses.filter((status) => status === "due-today").length, upcoming: statuses.filter((status) => status === "upcoming").length, completedToday: statuses.filter((status) => status === "completed").length };
};

export const startOfWeek = (date: Date) => addCalendarDays(date, -date.getDay());
