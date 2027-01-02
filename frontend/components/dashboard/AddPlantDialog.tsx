"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { daysSince, waterTask } from "../../lib/care";
import { PlantFormData, plantSchema } from "../../schemas/plant.schema";
import { plantIdentificationService } from "../../services/plant-identification.service";
import { productService } from "../../services/product.service";
import { NewPlant, Plant } from "../../types/dashboard.types";
import { Product } from "../../types/product.types";
import FormField from "../auth/FormField";
import Button from "../common/Button";
import Dialog from "../common/Dialog";
import Icon from "../common/Icon";
import Image from "../common/ProductImage";

const lightOptions = ["Low light", "Filtered sun", "Bright indirect", "Morning sun", "Full sun"];
const labelClass = "mb-1.5 block text-sm font-semibold text-forest";
const steps = ["Identify Your Plant", "Set Up Your Plant’s Environment", "Personalise Your Plant Care"];

const formValues = (plant?: Plant): PlantFormData => {
  const water = plant && waterTask(plant);
  return { productSlug: plant?.productSlug ?? "", nickname: plant?.nickname ?? "", name: plant?.name ?? "", room: plant?.room ?? "", light: plant?.light ?? "Bright indirect", waterEveryDays: water?.everyDays ?? 7, waterMl: plant?.waterMl ?? 250, daysSinceWatered: water?.lastDoneAt ? Math.max(0, daysSince(water.lastDoneAt)) : 0, mist: Boolean(plant?.tasks.some((task) => task.kind === "mist")), rotate: Boolean(plant?.tasks.some((task) => task.kind === "rotate")) };
};

type PlantPrefill = { productSlug?: string; name?: string };

function PlantForm({ plant, prefill, token, onSubmitPlant, onClose }: { plant?: Plant; prefill?: PlantPrefill; token?: string; onSubmitPlant: (plant: NewPlant) => Promise<void>; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [identifying, setIdentifying] = useState(false);
  const [identificationMessage, setIdentificationMessage] = useState<string | null>(null);
  const { register, handleSubmit, setError, setValue, reset, trigger, control, formState: { errors, isSubmitting } } = useForm<PlantFormData>({ resolver: zodResolver(plantSchema), defaultValues: plant ? formValues(plant) : { ...formValues(), ...prefill }, shouldFocusError: true });

  useEffect(() => { reset(plant ? formValues(plant) : { ...formValues(), ...prefill }); }, [plant, prefill, reset]);
  useEffect(() => { const controller = new AbortController(); productService.getProducts({ sort: "featured", limit: 48 }, controller.signal).then(({ items }) => setProducts(items.filter((item) => item.category !== "planters"))).catch(() => undefined); return () => controller.abort(); }, []);

  const productSlug = useWatch({ control, name: "productSlug" });
  const selectedProduct = useMemo(() => products.find((product) => product.slug === productSlug), [products, productSlug]);
  const visibleProducts = products.filter((product) => product.name.toLowerCase().includes(productSearch.trim().toLowerCase()));
  const productField = register("productSlug");

  const identifyPhoto = async (file: File) => {
    if (!token) return;
    setIdentifying(true); setIdentificationMessage(null);
    try {
      const result = await plantIdentificationService.identify(token, file); const best = result.candidates[0];
      if (!best) throw new Error("No likely plant was found. Try another photo or enter the plant manually.");
      setValue("name", best.name, { shouldValidate: true }); setIdentificationMessage(`Possible match: ${best.name} (${best.confidence}% confidence). Please confirm it before saving.`);
    } catch (error) { setIdentificationMessage((error as Error).message); } finally { setIdentifying(false); }
  };

  const next = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const fields: (keyof PlantFormData)[][] = [["name"], ["room", "light"], ["waterEveryDays", "waterMl", "daysSinceWatered"]];
    if (await trigger(fields[step])) setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const onSubmit = async ({ productSlug: selectedSlug, daysSinceWatered, ...data }: PlantFormData) => {
    const lastWatered = new Date(); lastWatered.setDate(lastWatered.getDate() - daysSinceWatered);
    try { await onSubmitPlant({ ...data, productSlug: selectedSlug || undefined, lastWateredAt: lastWatered.toISOString() }); }
    catch (error) { setError("root", { message: (error as Error).message }); }
  };

  return <form noValidate onSubmit={step === steps.length - 1 ? handleSubmit(onSubmit) : (event) => event.preventDefault()} className="max-h-[min(70dvh,620px)] overflow-y-auto p-6">
    <nav aria-label="Add plant progress" className="mb-6"><ol className="grid grid-cols-3 gap-2">{steps.map((label, index) => <li key={label} aria-current={index === step ? "step" : undefined}><div className={`border-t-2 pt-2 text-xs leading-4 ${index === step ? "border-solid font-semibold text-forest" : index < step ? "border-sage text-sage" : "border-line text-muted"}`}><span className="mr-1">{index + 1}.</span>{label}</div></li>)}</ol><p className="sr-only" aria-live="polite">Step {step + 1} of {steps.length}: {steps[step]}</p></nav>

    {step === 0 && <section aria-labelledby="identify-title"><h2 id="identify-title" className="font-display text-2xl text-forest">Identify Your Plant</h2><p className="mb-5 mt-1 text-sm text-muted">Choose a catalogue plant, identify one from a photo, or enter its name manually.</p><label htmlFor="plant-product-search" className={labelClass}>Search the Plantify catalogue</label><input id="plant-product-search" value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search plants" className="field mb-2" autoComplete="off" /><label htmlFor="plant-product" className={labelClass}>Catalogue plant <span className="font-normal text-muted">(optional)</span></label><select id="plant-product" className="field" {...productField} onChange={(event) => { void productField.onChange(event); const product = products.find((item) => item.slug === event.target.value); if (product) setValue("name", product.name, { shouldValidate: true }); }}><option value="">Something else</option>{visibleProducts.map((product) => <option key={product._id} value={product.slug}>{product.name}</option>)}</select>{selectedProduct && <div className="mt-3 flex items-center gap-3 rounded-md bg-tint/60 p-3"><Image src={selectedProduct.image} alt="" width={48} height={48} className="size-12 rounded object-cover" /><p className="text-sm font-semibold text-forest">{selectedProduct.name} selected</p></div>}{token && <div className="mt-5"><label htmlFor="plant-photo" className={labelClass}>Identify from a photo <span className="font-normal text-muted">(optional)</span></label><input id="plant-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={identifying} onChange={(event) => { const file = event.target.files?.[0]; if (file) void identifyPhoto(file); }} className="field py-2" /><p className="mt-1 text-xs text-muted">Use a clear photo of the leaves. You will confirm the result before saving.</p>{identifying && <p role="status" className="mt-2 text-sm text-muted">Analysing your photo…</p>}{identificationMessage && <p role="status" className="mt-2 text-sm text-forest">{identificationMessage}</p>}</div>}<div className="mt-5"><FormField id="plant-name" label="Plant name" placeholder="Monstera Deliciosa" error={errors.name?.message} {...register("name")} /></div></section>}

    {step === 1 && <section aria-labelledby="environment-title"><h2 id="environment-title" className="font-display text-2xl text-forest">Set Up Your Plant&apos;s Environment</h2><p className="mb-5 mt-1 text-sm text-muted">Tell us where your plant lives so its care details stay meaningful.</p><FormField id="plant-room" label="Room or location" placeholder="Living Room" error={errors.room?.message} {...register("room")} /><div className="mb-4"><label htmlFor="plant-light" className={labelClass}>Light condition</label><select id="plant-light" className="field" {...register("light")}>{lightOptions.map((option) => <option key={option}>{option}</option>)}</select>{errors.light && <p role="alert" className="mt-1 text-sm text-danger">Choose a light condition.</p>}</div></section>}

    {step === 2 && <section aria-labelledby="care-title"><h2 id="care-title" className="font-display text-2xl text-forest">Personalise Your Plant Care</h2><p className="mb-5 mt-1 text-sm text-muted">Set a routine that works for this plant and your home.</p><fieldset className="rounded-lg border border-line bg-tint/40 p-4"><legend className="px-1 font-semibold text-forest">Watering schedule</legend><div className="grid gap-x-6 sm:grid-cols-2"><FormField id="plant-every" label="How often should you water your plant?" type="number" min={1} max={90} error={errors.waterEveryDays?.message} {...register("waterEveryDays", { valueAsNumber: true })} /><FormField id="plant-ml" label="How much water does your plant need?" type="number" min={10} max={5000} step={10} error={errors.waterMl?.message} {...register("waterMl", { valueAsNumber: true })} /><FormField id="plant-since" label="When did you last water this plant?" type="number" min={0} max={90} hint="Use 0 if you watered it today." error={errors.daysSinceWatered?.message} {...register("daysSinceWatered", { valueAsNumber: true })} /></div></fieldset><fieldset className="mt-5"><legend className={labelClass}>Optional reminders</legend><div className="grid gap-3 sm:grid-cols-2"><label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-3 transition-colors hover:border-forest has-[:checked]:border-forest has-[:checked]:bg-tint"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-forest"><Icon name="drop" className="size-4" /></span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="font-semibold text-forest">Mist it</span><input type="checkbox" className="size-4 accent-solid" {...register("mist")} /></span><span className="mt-1 block text-xs text-muted">Every 3 days for extra humidity.</span></span></label><label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-3 transition-colors hover:border-forest has-[:checked]:border-forest has-[:checked]:bg-tint"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint text-forest"><Icon name="leaf" className="size-4" /></span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="font-semibold text-forest">Rotate it</span><input type="checkbox" className="size-4 accent-solid" {...register("rotate")} /></span><span className="mt-1 block text-xs text-muted">Every 14 days for even growth.</span></span></label></div></fieldset></section>}

    {step === 0 && <div className="-mt-4 pb-2"><FormField id="plant-nickname" label="Nickname (optional)" placeholder="Office Snake" error={errors.nickname?.message} {...register("nickname")} /></div>}
    {errors.root && <p role="alert" className="mt-4 text-sm text-danger">{errors.root.message}</p>}
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><button type="button" onClick={(event) => { event.preventDefault(); onClose(); }} className="h-11 px-2 text-sm font-semibold text-muted hover:text-forest focus-visible:outline focus-visible:outline-2">Cancel</button><div className="flex gap-2">{step > 0 && <button type="button" className="inline-flex h-11 items-center justify-center rounded-sm border border-forest px-6 text-sm font-semibold text-forest transition-colors hover:bg-solid hover:text-white focus-visible:outline focus-visible:outline-2" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setStep((current) => Math.max(current - 1, 0)); }}>Back</button>}{step < steps.length - 1 ? <button type="button" className="inline-flex h-11 items-center justify-center rounded-sm bg-solid px-6 text-sm font-semibold text-white transition-colors hover:bg-solid-hover focus-visible:outline focus-visible:outline-2" onClick={(event) => void next(event)}>Next</button> : <Button type="submit" disabled={isSubmitting || identifying}>{isSubmitting ? (plant ? "Saving…" : "Adding…") : plant ? "Save Changes" : "Add Plant"}</Button>}</div></div>
  </form>;
}

export default function AddPlantDialog({ open, onClose, onAdd, plant, prefill, token, onSave }: { open: boolean; onClose: () => void; onAdd: (plant: NewPlant) => Promise<void>; plant?: Plant; prefill?: PlantPrefill; token?: string; onSave?: (plant: NewPlant) => Promise<void> }) {
  return <Dialog open={open} onClose={onClose} title={plant ? "Edit plant" : "Add a plant"} variant="modal"><PlantForm key={`${open}-${plant?._id ?? prefill?.productSlug ?? "new"}`} plant={plant} prefill={prefill} token={token} onSubmitPlant={plant && onSave ? onSave : onAdd} onClose={onClose} /></Dialog>;
}
