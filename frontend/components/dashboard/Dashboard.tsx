"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { needsWater, todaysCare } from "../../lib/care";
import { orderService, plantService } from "../../services/dashboard.service";
import { AuthUser } from "../../types/auth.types";
import { CareKind, NewPlant, Order, Plant } from "../../types/dashboard.types";
import Button from "../common/Button";
import Icon from "../common/Icon";
import AccountCard from "./AccountCard";
import AddPlantDialog from "./AddPlantDialog";
import DashboardHeader from "./DashboardHeader";
import PlantCard from "./PlantCard";
import RecentOrders from "./RecentOrders";
import SeasonalTip from "./SeasonalTip";
import StatCards from "./StatCards";
import TodaysCare from "./TodaysCare";

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

const summary = (plants: Plant[], hasDelivery: boolean) => {
  const due = plants.filter(needsWater).length;
  const care =
    plants.length === 0
      ? "Add the plants you have at home and we will help you keep them watered."
      : due === 0
        ? "Your indoor collection is thriving, and nothing needs water today."
        : `Your indoor collection is growing. ${due === 1 ? "One plant is" : `${due} plants are`} due for watering today.`;
  return hasDelivery ? `${care} Your latest order is on its way.` : care;
};

export default function Dashboard({ user, token }: { user: AuthUser; token: string }) {
  const toast = useToast();
  const [plants, setPlants] = useState<Plant[] | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([plantService.getPlants(token, controller.signal), orderService.getOrders(token, controller.signal)])
      .then(([nextPlants, nextOrders]) => {
        setPlants(nextPlants);
        setOrders(nextOrders);
      })
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [token, attempt]);

  const run = async (id: string, action: () => Promise<void>) => {
    setBusy(id);
    try {
      await action();
    } catch (reason) {
      toast.error((reason as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const markDone = (id: string, kind: CareKind) =>
    run(id, async () => {
      const updated = await plantService.markCareDone(token, id, kind);
      setPlants((current) => current?.map((plant) => (plant._id === id ? updated : plant)) ?? null);
      toast.success(kind === "water" ? `${updated.name} is watered.` : "Marked as done.");
    });

  const remove = (plant: Plant) => {
    if (!window.confirm(`Remove ${plant.name} from your collection?`)) return;
    void run(plant._id, async () => {
      await plantService.removePlant(token, plant._id);
      setPlants((current) => current?.filter((item) => item._id !== plant._id) ?? null);
      toast.info(`${plant.name} was removed.`);
    });
  };

  const add = async (data: NewPlant) => {
    const plant = await plantService.addPlant(token, data);
    setPlants((current) => [...(current ?? []), plant]);
    setAdding(false);
    toast.success(`${plant.name} joined your collection.`);
  };

  const activeOrder = orders.find((order) => order.status === "in-transit" || order.status === "processing");
  const term = search.trim().toLowerCase();
  const shown = plants?.filter((plant) => `${plant.name} ${plant.room}`.toLowerCase().includes(term)) ?? [];

  return (
    <div id="overview" className="flex min-h-screen flex-col">
      <DashboardHeader user={user} search={search} onSearch={setSearch} />
      <main className="shell flex-1 pb-16 pt-12">
        <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="headline">
              {greeting()}, {user.fullName.split(" ")[0]}
            </h1>
            {plants && <p className="mt-1 max-w-[560px] text-muted">{summary(plants, activeOrder?.status === "in-transit")}</p>}
          </div>
          <Button disabled={!plants} onClick={() => setAdding(true)} className="shrink-0 gap-2">
            <Icon name="plus" className="size-4" /> Add a Plant
          </Button>
        </div>

        {!plants && error && (
          <div role="alert" className="rounded-lg bg-surface p-8">
            <p className="mb-5">We could not load your dashboard. {error}</p>
            <Button
              onClick={() => {
                setError(null);
                setAttempt(attempt + 1);
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {!plants && !error && (
          <div role="status" className="grid animate-pulse gap-6 md:grid-cols-3">
            <span className="sr-only">Loading your dashboard</span>
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-32 rounded-lg bg-tint" />
            ))}
          </div>
        )}

        {plants && (
          <>
            <StatCards plants={plants} activeOrder={activeOrder} />
            <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,740fr)_minmax(0,350fr)]">
              <div className="flex flex-col gap-12">
                <section id="my-plants" aria-labelledby="plants-title">
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <h2 id="plants-title" className="font-display text-2xl text-forest">
                      My Indoor Collection
                    </h2>
                    <p className="text-sm text-muted">
                      {plants.length} {plants.length === 1 ? "plant" : "plants"} at home
                    </p>
                  </div>
                  {shown.length === 0 ? (
                    <p className="rounded-lg bg-surface p-6 text-muted">
                      {plants.length === 0 ? "No plants yet. Choose “Add a Plant” to start your collection." : "None of your plants match that search."}
                    </p>
                  ) : (
                    <ul className="grid gap-6 sm:grid-cols-2">
                      {shown.map((plant) => (
                        <PlantCard key={plant._id} plant={plant} busy={busy !== null} onWater={() => markDone(plant._id, "water")} onRemove={() => remove(plant)} />
                      ))}
                    </ul>
                  )}
                </section>
                <RecentOrders orders={orders} />
              </div>
              <div className="flex flex-col gap-8">
                <TodaysCare hasPlants={plants.length > 0} tasks={todaysCare(plants)} busy={busy} onDone={markDone} />
                <SeasonalTip />
                <AccountCard user={user} />
              </div>
            </div>
          </>
        )}
      </main>
      <footer className="border-t border-line bg-page">
        <div className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} Plantify. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-forest">Home</Link>
            <Link href="/info/care-support" className="hover:text-forest">Plant Support</Link>
            <Link href="/info/privacy-policy" className="hover:text-forest">Privacy</Link>
          </div>
        </div>
      </footer>
      <AddPlantDialog open={adding} onClose={() => setAdding(false)} onAdd={add} />
    </div>
  );
}
