import { CareKind, CareTask, Plant } from "../types/dashboard.types";

const DAY = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** Calendar days in the visitor's own time zone, so "today" means their today. */
export const daysSince = (iso: string) => Math.round((startOfDay(new Date()) - startOfDay(new Date(iso))) / DAY);

/** 0 is due today, a negative number is overdue. A task never done yet is due today. */
export const dueInDays = (task: CareTask) => (task.lastDoneAt ? task.everyDays - daysSince(task.lastDoneAt) : 0);

export const isDoneToday = (task: CareTask) => task.lastDoneAt !== undefined && daysSince(task.lastDoneAt) <= 0;

export const waterTask = (plant: Plant) => plant.tasks.find((task) => task.kind === "water");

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
