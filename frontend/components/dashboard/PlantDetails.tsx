"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../../contexts/ToastContext";
import { displayPlantName, dueInDays, waterTask } from "../../lib/care";
import { plantService } from "../../services/dashboard.service";
import { NewPlant, Plant, CareKind } from "../../types/dashboard.types";
import Button from "../common/Button";
import Icon from "../common/Icon";
import Image from "../common/ProductImage";
import AddPlantDialog from "./AddPlantDialog";
import CareHistoryList from "./CareHistoryList";
import PlantCareGuideContent from "../care/PlantCareGuideContent";
import { plantCareGuideService } from "../../services/plant-care-guide.service";
import { PlantCareGuide } from "../../types/plant-care-guide.types";

const taskLabel: Record<CareKind, string> = { water: "Watering", mist: "Misting", rotate: "Rotation" };
const dateText = (value?: string) => value ? new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" }) : "Not recorded yet";

export default function PlantDetails({ id, token }: { id: string; token: string }) {
  const router = useRouter();
  const toast = useToast();
  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<CareKind | null>(null);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const [guideState, setGuideState] = useState<{ slug: string; guide: PlantCareGuide | null; error: string | null }>({ slug: "", guide: null, error: null });
  const [guideAttempt, setGuideAttempt] = useState(0);

  const load = useCallback(() => {
    setLoading(true); setError(null);
    const controller = new AbortController();
    plantService.getPlant(token, id, controller.signal).then(setPlant).catch((reason: Error) => {
      if (!controller.signal.aborted) { setPlant(null); setError(reason.message); }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, token]);

  useEffect(() => {
    const controller = new AbortController();
    plantService.getPlant(token, id, controller.signal).then(setPlant).catch((reason: Error) => {
      if (!controller.signal.aborted) { setPlant(null); setError(reason.message); }
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, token]);

  useEffect(() => {
    const slug = plant?.productSlug;
    if (!slug) return;
    const controller = new AbortController();
    plantCareGuideService.getCachedByProductSlug(slug, controller.signal).then((guide) => {
      setGuideState({ slug, guide, error: null });
    }).catch((reason: Error) => {
      if (!controller.signal.aborted) setGuideState({ slug, guide: null, error: reason.message });
    });
    return () => controller.abort();
  }, [plant?.productSlug, guideAttempt]);

  const completeCare = async (kind: CareKind) => {
    if (!plant || busy) return;
    setBusy(kind);
    try {
      const updated = await plantService.markCareDone(token, plant._id, kind);
      setPlant(updated); setHistoryRefresh((value) => value + 1);
      toast.success(kind === "water" ? `${displayPlantName(updated)} is watered.` : `${taskLabel[kind]} marked as done.`);
    } catch (reason) { toast.error((reason as Error).message); }
    finally { setBusy(null); }
  };

  const remove = async () => {
    if (!plant || !window.confirm(`Remove ${displayPlantName(plant)} from your collection?`)) return;
    try { await plantService.removePlant(token, plant._id); toast.info(`${displayPlantName(plant)} was removed.`); router.push("/dashboard"); }
    catch (reason) { toast.error((reason as Error).message); }
  };

  const save = async (data: NewPlant) => {
    if (!plant) return;
    const updated = await plantService.updatePlant(token, plant._id, data);
    setPlant(updated); setEditing(false); setHistoryRefresh((value) => value + 1); toast.success(`${displayPlantName(updated)} was updated.`);
  };

  if (loading) return <main className="shell py-16" role="status"><div className="h-8 w-48 animate-pulse rounded bg-tint" /><div className="mt-8 h-64 animate-pulse rounded-lg bg-tint" /><span className="sr-only">Loading plant details</span></main>;
  if (!plant) return <main className="shell py-16"><div role="alert" className="rounded-lg border border-line bg-surface p-8"><h1 className="font-display text-3xl text-forest">Plant not found</h1><p className="mt-2 text-muted">{error ?? "This plant may have been removed or is no longer available."}</p><div className="mt-6 flex gap-3"><Button onClick={load}>Try again</Button><Link href="/dashboard" className="inline-flex h-11 items-center rounded-sm border border-forest px-6 text-sm font-semibold text-forest">Back to My Plants</Link></div></div></main>;

  const displayName = displayPlantName(plant);
  const water = waterTask(plant);
  const enabledTasks = plant.tasks;
  const guideSlug = plant.productSlug ?? "";
  const guide = guideState.slug === guideSlug ? guideState.guide : null;
  const guideLoading = Boolean(guideSlug && guideState.slug !== guideSlug);
  return <div className="min-h-screen"><main className="shell pb-16 pt-8">
    <Link href="/dashboard#my-plants" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-sage"><Icon name="back" className="size-4" /> Back to My Plants</Link>
    <div className="mt-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">My plant</p><h1 className="mt-1 font-display text-4xl text-forest">{displayName}</h1>{plant.nickname && <p className="mt-1 text-muted">{plant.name}</p>}<p className="mt-2 text-sm text-muted">{plant.room} · {plant.light}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => setEditing(true)}>Edit Plant</Button><Button variant="light" onClick={() => void remove()}>Remove</Button></div></div>
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"><section className="rounded-lg border border-line bg-surface p-5"><div className="relative aspect-[4/3] overflow-hidden rounded-md bg-tint">{plant.image ? <Image src={plant.image} alt={`${plant.name} in ${plant.room}`} fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" /> : <div className="grid h-full place-items-center text-forest"><Icon name="leaf" className="size-16" /></div>}</div><dl className="mt-5 grid grid-cols-2 gap-4 text-sm"><div><dt className="text-muted">Species</dt><dd className="mt-1 font-semibold text-forest">{plant.name}</dd></div><div><dt className="text-muted">Location</dt><dd className="mt-1 font-semibold text-forest">{plant.room}</dd></div><div><dt className="text-muted">Light</dt><dd className="mt-1 font-semibold text-forest">{plant.light}</dd></div><div><dt className="text-muted">Water status</dt><dd className="mt-1 font-semibold text-forest">{water && dueInDays(water) <= 0 ? "Due today" : "On schedule"}</dd></div></dl></section>
      <section className="space-y-6"><div className="rounded-lg border border-line bg-surface p-6"><h2 className="font-display text-2xl text-forest">Care summary</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{enabledTasks.map((task) => <div key={task.kind} className="rounded-md border border-line bg-page p-4"><p className="text-sm font-semibold text-forest">{taskLabel[task.kind]}</p><p className="mt-1 text-sm text-muted">Every {task.everyDays} days{task.kind === "water" ? ` · ${plant.waterMl} ml` : ""}</p><p className="mt-2 text-xs text-muted">Last completed: {dateText(task.lastDoneAt)}</p><p className="mt-1 text-xs font-semibold text-sage">{dueInDays(task) <= 0 ? "Due today" : `Next in ${dueInDays(task)} ${dueInDays(task) === 1 ? "day" : "days"}`}</p></div>)}</div></div>
        <div className="rounded-lg border border-line bg-surface p-6"><div className="flex items-baseline justify-between gap-4"><h2 className="font-display text-2xl text-forest">Quick care</h2><span className="text-xs text-muted">Update this plant</span></div><div className="mt-4 flex flex-wrap gap-3">{enabledTasks.map((task) => <Button key={task.kind} disabled={busy !== null} onClick={() => void completeCare(task.kind)}>{busy === task.kind ? "Saving…" : task.kind === "water" ? `Mark Watered · ${plant.waterMl} ml` : `Complete ${taskLabel[task.kind]}`}</Button>)}</div></div></section></div>
    <div className="mt-8"><PlantCareGuideContent guide={guide} title="Standard Care Guide" description="General care recommendations for this plant species. Your personal care schedule is managed separately." loading={guideLoading} error={guideState.slug === guideSlug ? guideState.error : null} unavailableMessage={guideSlug ? "A detailed species guide is not available yet." : "This plant was added manually, so an approved species guide is not linked yet."} onRetry={guideSlug && guideState.error ? () => setGuideAttempt((value) => value + 1) : undefined} /></div>
    <section className="mt-8 rounded-lg border border-line bg-surface p-6"><div className="mb-4 flex items-baseline justify-between gap-4"><h2 className="font-display text-2xl text-forest">Care history</h2><span className="text-xs text-muted">Newest first</span></div><CareHistoryList plant={plant} token={token} refreshKey={historyRefresh} /></section>
    </main><AddPlantDialog open={editing} onClose={() => setEditing(false)} onAdd={async () => undefined} token={token} plant={plant} onSave={save} /></div>;
}
