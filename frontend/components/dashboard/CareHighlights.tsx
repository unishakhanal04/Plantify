"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { displayPlantName } from "../../lib/care";
import { plantCareGuideService } from "../../services/plant-care-guide.service";
import { Plant } from "../../types/dashboard.types";
import { PlantCareGuide } from "../../types/plant-care-guide.types";
import Button from "../common/Button";
import Icon from "../common/Icon";

interface GuideEntry {
  plant: Plant;
  guide: PlantCareGuide;
}

interface CareHighlightsProps {
  plants: Plant[];
}

/** Shows approved species guidance for plants already in the customer's collection. */
export default function CareHighlights({ plants }: CareHighlightsProps) {
  const [entries, setEntries] = useState<GuideEntry[]>([]);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState("");
  const [attempt, setAttempt] = useState(0);
  const slugs = useMemo(
    () => Array.from(new Set(plants.map((plant) => plant.productSlug).filter((slug): slug is string => Boolean(slug)))),
    [plants]
  );
  const requestKey = `${slugs.join(",")}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    if (slugs.length === 0) {
      return () => controller.abort();
    }

    Promise.all(slugs.map(async (slug) => ({ slug, guide: await plantCareGuideService.getCachedByProductSlug(slug, controller.signal) })))
      .then((guides) => {
        if (controller.signal.aborted) return;
        const bySlug = new Map(guides.filter((item): item is { slug: string; guide: PlantCareGuide } => item.guide !== null).map((item) => [item.slug, item.guide]));
        setEntries(plants.filter((plant) => plant.productSlug && bySlug.has(plant.productSlug)).map((plant) => ({ plant, guide: bySlug.get(plant.productSlug!)! })));
        setErrorKey(null);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setEntries([]);
        setErrorKey(requestKey);
        setLoadedKey(requestKey);
      });
    return () => controller.abort();
  }, [plants, requestKey, slugs]);

  if (slugs.length > 0 && loadedKey !== requestKey) {
    return <section aria-labelledby="care-highlights-title" className="mt-8 rounded-lg border border-line bg-tint/60 p-6"><h2 id="care-highlights-title" className="font-display text-2xl text-forest">Care highlights for your plants</h2><p role="status" className="mt-2 text-sm text-muted">Loading guidance for your collection…</p></section>;
  }

  if (errorKey === requestKey) {
    return <section aria-labelledby="care-highlights-title" className="mt-8 rounded-lg border border-line bg-tint/60 p-6"><h2 id="care-highlights-title" className="font-display text-2xl text-forest">Care highlights for your plants</h2><p role="alert" className="mt-2 text-sm text-muted">We couldn&apos;t load your plant-care highlights right now.</p><Button variant="outline" className="mt-4" onClick={() => setAttempt((value) => value + 1)}>Try again</Button></section>;
  }

  if (slugs.length === 0 || entries.length === 0) {
    return <section aria-labelledby="care-highlights-title" className="mt-8 rounded-lg border border-line bg-tint/60 p-6"><h2 id="care-highlights-title" className="font-display text-2xl text-forest">Care highlights for your plants</h2><p className="mt-2 max-w-2xl text-sm text-muted">Approved species guidance will appear here when it is available for a plant in your collection. Your personal care schedule remains available in Today&apos;s Care.</p></section>;
  }

  return (
    <section aria-labelledby="care-highlights-title" className="mt-8 rounded-lg border border-line bg-tint/60 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 id="care-highlights-title" className="font-display text-2xl text-forest">Care highlights for your plants</h2>
          <p className="mt-1 text-xs text-muted">General species guidance for plants you own. Your personal schedule is managed separately.</p>
        </div>
        <Link href="#my-plants" className="text-sm font-semibold text-forest underline underline-offset-4">View My Plants</Link>
      </div>
      <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {entries.slice(0, 6).map(({ plant, guide }) => {
          const highlights = [guide.light && ["Light", guide.light], guide.watering && ["Watering", guide.watering], guide.humidity && ["Humidity", guide.humidity]].filter((item): item is [string, string] => Boolean(item));
          return (
            <li key={plant._id} className="rounded-md border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-semibold text-forest">{displayPlantName(plant)}</p>{plant.nickname && <p className="text-xs text-muted">{plant.name}</p>}</div>
                <Icon name="leaf" className="size-5 shrink-0 text-sage" aria-hidden="true" />
              </div>
              {highlights.length > 0 ? <dl className="mt-3 space-y-2 text-xs">{highlights.map(([label, value]) => <div key={label}><dt className="font-semibold text-muted">{label}</dt><dd className="mt-0.5 text-forest">{value}</dd></div>)}</dl> : <p className="mt-3 text-sm text-muted">Open this plant for its available care guide.</p>}
              <Link href={`/dashboard/plants/${plant._id}`} className="mt-4 inline-block text-xs font-semibold text-forest underline underline-offset-4">View plant guide</Link>
            </li>
          );
        })}
      </ul>
      {entries.length > 6 && <p className="mt-4 text-xs text-muted">Showing highlights for six plants. Open My Plants to view the rest.</p>}
    </section>
  );
}
