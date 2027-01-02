import { PlantCareGuide } from "../../types/plant-care-guide.types";
import Icon, { IconName } from "../common/Icon";

interface Props {
  guide: PlantCareGuide | null;
  title: string;
  description: string;
  loading?: boolean;
  error?: string | null;
  unavailableMessage?: string;
  legacyLight?: string;
  legacyWatering?: string;
  legacyPetNote?: string;
  onRetry?: () => void;
}

const glanceIcons: Record<string, IconName> = { Light: "sun", Watering: "drop", Humidity: "drop", Temperature: "sun" };

export default function PlantCareGuideContent({ guide, title, description, loading = false, error = null, unavailableMessage, legacyLight, legacyWatering, legacyPetNote, onRetry }: Props) {
  const glance = [
    { label: "Light", value: guide?.light ?? legacyLight }, { label: "Watering", value: guide?.watering ?? legacyWatering },
    { label: "Humidity", value: guide?.humidity }, { label: "Temperature", value: guide?.temperature },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));
  const details = [guide?.soil && { title: "Soil", body: guide.soil }, guide?.fertiliser && { title: "Fertiliser", body: guide.fertiliser }, guide?.pruning && { title: "Pruning", body: guide.pruning }, guide?.repotting && { title: "Repotting", body: guide.repotting }, guide?.propagation && { title: "Propagation", body: guide.propagation }].filter((item): item is { title: string; body: string } => Boolean(item));
  const hasDetails = Boolean(guide && (details.length > 0 || guide.commonProblems.length > 0 || guide.toxicity || guide.seasonalAdvice.length > 0));

  if (loading) return <section aria-labelledby="care-guide-title" className="rounded-lg border border-line bg-tint/60 p-4"><h2 id="care-guide-title" className="font-display text-xl text-forest">{title}</h2><p role="status" className="mt-3 text-sm text-muted">Loading care guidance…</p></section>;
  if (!guide && glance.length === 0 && !legacyPetNote) return <section aria-labelledby="care-guide-title" className="rounded-lg border border-line bg-tint/60 p-4"><h2 id="care-guide-title" className="font-display text-xl text-forest">{title}</h2><p className="mt-2 text-sm text-muted">{unavailableMessage ?? "Detailed care guidance is not available yet."}</p></section>;

  return <section aria-labelledby="care-guide-title" className="rounded-lg border border-line bg-tint/60 p-4">
    <h2 id="care-guide-title" className="font-display text-xl text-forest">{title}</h2><p className="mt-1 text-xs leading-5 text-muted">{description}</p>
    {error && <div role="alert" className="mt-3 rounded-md bg-surface px-3 py-2 text-xs text-muted"><p>Detailed guidance is unavailable right now. {unavailableMessage ?? "Please try again later."}</p>{onRetry && <button type="button" onClick={onRetry} className="mt-2 font-semibold text-forest underline underline-offset-4">Try again</button>}</div>}
    {guide && <p className="mt-3 text-xs font-semibold text-sage">Reviewed {new Date(guide.lastReviewedAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</p>}
    {glance.length > 0 && <><h3 className="mt-5 text-sm font-semibold uppercase tracking-[0.08em] text-forest">Care at a glance</h3><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">{glance.map(({ label, value }) => <div key={label} className="rounded-md bg-surface px-3 py-2.5"><dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-muted"><Icon name={glanceIcons[label]} className="size-4 text-forest" />{label}</dt><dd className="mt-1 text-forest">{value}</dd></div>)}</dl></>}
    {legacyPetNote && <div className="mt-3 rounded-md bg-surface px-3 py-2.5 text-sm"><p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Catalogue pet note</p><p className="mt-1 text-forest">{legacyPetNote}</p></div>}
    {hasDetails && <div className="mt-5"><h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-forest">More care details</h3><div className="mt-2 divide-y divide-line rounded-md bg-surface px-3">{details.map(({ title: detailTitle, body }) => <details key={detailTitle} className="group py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest [&::-webkit-details-marker]:hidden">{detailTitle}<span className="text-xl text-sage transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary><p className="pt-2 text-sm text-muted">{body}</p></details>)}{guide?.commonProblems.length ? <details className="group py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest [&::-webkit-details-marker]:hidden">Common plant problems<span className="text-xl text-sage transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary><div className="space-y-4 pt-3">{guide.commonProblems.map((problem) => <article key={problem.title} className="text-sm"><h4 className="font-semibold text-forest">{problem.title}</h4><p className="mt-1 text-muted"><strong>Symptoms:</strong> {problem.symptoms}</p><p className="mt-1 text-muted"><strong>Possible causes:</strong> {problem.possibleCauses}</p><p className="mt-1 text-muted"><strong>Try:</strong> {problem.recommendedActions}</p></article>)}</div></details> : null}{guide?.toxicity && <details className="group py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest [&::-webkit-details-marker]:hidden">Toxicity and pet safety<span className="text-xl text-sage transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary><p className="pt-2 text-sm text-muted">{guide.toxicity}</p></details>}{guide?.seasonalAdvice.length ? <details className="group py-3"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-forest [&::-webkit-details-marker]:hidden">Seasonal advice<span className="text-xl text-sage transition-transform group-open:rotate-45" aria-hidden="true">+</span></summary><ul className="list-disc space-y-1 pt-2 pl-5 text-sm text-muted">{guide.seasonalAdvice.map((advice) => <li key={advice}>{advice}</li>)}</ul></details> : null}</div></div>}
  </section>;
}
