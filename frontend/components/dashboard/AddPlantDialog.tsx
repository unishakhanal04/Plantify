"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { PlantFormData, plantSchema } from "../../schemas/plant.schema";
import { productService } from "../../services/product.service";
import { NewPlant } from "../../types/dashboard.types";
import { Product } from "../../types/product.types";
import FormField from "../auth/FormField";
import Button from "../common/Button";
import Dialog from "../common/Dialog";

const lightOptions = ["Low light", "Filtered sun", "Bright indirect", "Morning sun", "Full sun"];

const labelClass = "mb-1.5 block text-sm font-semibold text-forest";

function PlantForm({ onAdd }: { onAdd: (plant: NewPlant) => Promise<void> }) {
  const [products, setProducts] = useState<Product[]>([]);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PlantFormData>({
    resolver: zodResolver(plantSchema),
    defaultValues: { productSlug: "", name: "", room: "", light: "Bright indirect", waterEveryDays: 7, waterMl: 250, daysSinceWatered: 0, mist: false, rotate: false },
  });

  useEffect(() => {
    const controller = new AbortController();
    productService
      .getProducts({ sort: "featured", limit: 48 }, controller.signal)
      .then(({ items }) => setProducts(items.filter((item) => item.category !== "planters")))
      .catch(() => {
        // The list only fills in a name and photo. Typing a name still works.
      });
    return () => controller.abort();
  }, []);

  const productField = register("productSlug");

  const onSubmit = async ({ productSlug, daysSinceWatered, ...data }: PlantFormData) => {
    const lastWatered = new Date();
    lastWatered.setDate(lastWatered.getDate() - daysSinceWatered);
    try {
      await onAdd({ ...data, productSlug: productSlug || undefined, lastWateredAt: lastWatered.toISOString() });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto p-6">
      <div className="grid gap-x-6 sm:grid-cols-2">
        <div className="mb-4">
          <label htmlFor="plant-product" className={labelClass}>
            Type of plant
          </label>
          <select
            id="plant-product"
            className="field"
            {...productField}
            onChange={(event) => {
              void productField.onChange(event);
              const product = products.find((item) => item.slug === event.target.value);
              if (product) setValue("name", product.name, { shouldValidate: true });
            }}
          >
            <option value="">Something else</option>
            {products.map((product) => (
              <option key={product._id} value={product.slug}>
                {product.name}
              </option>
            ))}
          </select>
        </div>
        <FormField id="plant-name" label="Name" placeholder="Monstera Deliciosa" error={errors.name?.message} {...register("name")} />
        <FormField id="plant-room" label="Room" placeholder="Living Room" error={errors.room?.message} {...register("room")} />
        <div className="mb-4">
          <label htmlFor="plant-light" className={labelClass}>
            Light
          </label>
          <select id="plant-light" className="field" {...register("light")}>
            {lightOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
        <FormField id="plant-every" label="Water every (days)" type="number" min={1} max={90} error={errors.waterEveryDays?.message} {...register("waterEveryDays", { valueAsNumber: true })} />
        <FormField id="plant-ml" label="Water amount (ml)" type="number" min={10} max={5000} step={10} error={errors.waterMl?.message} {...register("waterMl", { valueAsNumber: true })} />
        <FormField id="plant-since" label="Days since last watered" type="number" min={0} max={90} hint="Use 0 if you watered it today." error={errors.daysSinceWatered?.message} {...register("daysSinceWatered", { valueAsNumber: true })} />
        <fieldset className="mb-4 text-sm">
          <legend className={labelClass}>Also remind me to</legend>
          <label className="flex items-center gap-2.5 py-1">
            <input type="checkbox" className="size-4 accent-solid" {...register("mist")} /> Mist it every 3 days
          </label>
          <label className="flex items-center gap-2.5 py-1">
            <input type="checkbox" className="size-4 accent-solid" {...register("rotate")} /> Rotate it every 14 days
          </label>
        </fieldset>
      </div>
      {errors.root && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "Adding…" : "Add plant"}
      </Button>
    </form>
  );
}

export default function AddPlantDialog({ open, onClose, onAdd }: { open: boolean; onClose: () => void; onAdd: (plant: NewPlant) => Promise<void> }) {
  return (
    <Dialog open={open} onClose={onClose} title="Add a plant" variant="modal">
      <PlantForm onAdd={onAdd} />
    </Dialog>
  );
}
