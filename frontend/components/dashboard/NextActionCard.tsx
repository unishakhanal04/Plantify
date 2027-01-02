import Link from "next/link";
import { addCalendarDays, calendarEntries, displayPlantName, todaysCare } from "../../lib/care";
import { Order, Plant } from "../../types/dashboard.types";
import Button from "../common/Button";
import Icon from "../common/Icon";

interface NextActionCardProps {
  plants: Plant[];
  activeOrder?: Order;
  onAddPlant: () => void;
}

/** A small, state-driven prompt that gives the dashboard one useful next step. */
export default function NextActionCard({ plants, activeOrder, onAddPlant }: NextActionCardProps) {
  if (plants.length === 0) {
    return (
      <section aria-labelledby="next-action-title" className="mt-8 rounded-lg border border-line bg-tint p-6">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-forest" aria-hidden="true">
            <Icon name="leaf" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage">Getting started</p>
            <h2 id="next-action-title" className="mt-1 font-display text-2xl text-forest">Start your indoor collection</h2>
            <p className="mt-1 max-w-xl text-sm text-muted">Add a plant you already own and Plantify will organise its care reminders for you.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={onAddPlant}>Add your first plant</Button>
              <Link href="/shop" className="inline-flex h-11 items-center rounded-sm border border-forest px-5 text-sm font-semibold text-forest transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid">Browse plants</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const pending = todaysCare(plants).find((task) => !task.done);
  if (pending) {
    const name = displayPlantName(pending.plant);
    const detail = pending.kind === "water" ? `${pending.plant.waterMl} ml · ${pending.plant.room}` : `${pending.plant.room} · ${pending.kind === "mist" ? "Humidity reminder" : "Even growth"}`;
    return (
      <section aria-labelledby="next-action-title" className="mt-8 rounded-lg border border-line bg-surface p-6 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tint text-forest" aria-hidden="true"><Icon name="check" className="size-5" /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage">Your next step</p>
              <h2 id="next-action-title" className="mt-1 font-display text-2xl text-forest">{pending.kind === "water" ? "Water" : pending.kind === "mist" ? "Mist" : "Rotate"} {name}</h2>
              <p className="mt-1 text-sm text-muted">{detail}</p>
              <p className="mt-2 text-xs font-semibold text-forest">Start with today&apos;s care, then keep your routine moving.</p>
            </div>
          </div>
          <Link href="#care" className="inline-flex h-10 shrink-0 items-center rounded-sm bg-solid px-4 text-sm font-semibold text-white transition-colors hover:bg-solid-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid">Open today&apos;s care</Link>
        </div>
      </section>
    );
  }

  const today = new Date();
  const next = calendarEntries(plants, addCalendarDays(today, 1), addCalendarDays(today, 30), today).find((entry) => entry.status === "upcoming");
  if (next) {
    const name = displayPlantName(next.plant);
    const action = next.kind === "water" ? "Water" : next.kind === "mist" ? "Mist" : "Rotate";
    return (
      <section aria-labelledby="next-action-title" className="mt-8 rounded-lg border border-line bg-surface p-6 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage">Your next step</p>
            <h2 id="next-action-title" className="mt-1 font-display text-2xl text-forest">Keep your routine going</h2>
            <p className="mt-1 text-sm text-muted">{action} {name} on {next.date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}.</p>
          </div>
          <Link href={`/dashboard/plants/${next.plant._id}`} className="inline-flex h-10 shrink-0 items-center rounded-sm border border-forest px-4 text-sm font-semibold text-forest transition-colors hover:bg-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid">View {name}</Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="next-action-title" className="mt-8 rounded-lg border border-line bg-tint p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-sage">Your next step</p>
          <h2 id="next-action-title" className="mt-1 font-display text-2xl text-forest">Your collection is up to date</h2>
          <p className="mt-1 text-sm text-muted">There are no upcoming reminders right now. Explore your plants or browse the shop when you are ready.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="#my-plants" className="inline-flex h-10 items-center rounded-sm border border-forest px-4 text-sm font-semibold text-forest hover:bg-surface">View My Plants</Link>
          <Link href="/shop" className="inline-flex h-10 items-center rounded-sm bg-solid px-4 text-sm font-semibold text-white hover:bg-solid-hover">Browse plants</Link>
        </div>
      </div>
      {activeOrder && <p className="mt-4 text-xs text-muted">Your order {activeOrder.number} is still being prepared; you can follow it from Recent Orders.</p>}
    </section>
  );
}
