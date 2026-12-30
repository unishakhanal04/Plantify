"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "../common/ProductImage";
import { ChangeEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { ProductFormData, productSchema } from "../../schemas/product.schema";
import { adminService } from "../../services/admin.service";
import { ProductInput } from "../../types/admin.types";
import { Category, Product } from "../../types/product.types";
import FormField from "../auth/FormField";
import Button from "../common/Button";
import Icon from "../common/Icon";

const MAX_PHOTO = 5 * 1024 * 1024;

const labelClass = "mb-1.5 block text-sm font-semibold text-forest";

interface ProductFormProps {
  token: string;
  /** Leave out to add a new product. */
  product?: Product;
  categories: Category[];
  onSaved: (product: Product) => void;
}

export default function ProductForm({ token, product, categories, onSaved }: ProductFormProps) {
  const [image, setImage] = useState(product?.image ?? "");
  const [imageError, setImageError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      category: product?.category ?? categories[0]?.slug ?? "",
      price: product?.price,
      stock: product?.stock,
      light: product?.light ?? "",
      water: product?.water ?? "",
      featured: product?.featured ?? false,
    },
  });

  const handlePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setImageError("Choose a JPG, PNG or WebP photo.");
    if (file.size > MAX_PHOTO) return setImageError("Choose a photo smaller than 5 MB.");

    setImageError(null);
    setUploading(true);
    try {
      setImage((await adminService.uploadImage(token, file)).image);
    } catch (error) {
      setImageError((error as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    if (!image) return setImageError("Choose a photo.");
    try {
      if (!product) return onSaved(await adminService.createProduct(token, { ...data, image }));

      // Send only what changed, so saving a new name cannot undo a sale's effect on stock.
      const changed: Partial<ProductInput> = Object.fromEntries(
        Object.entries(data).filter(([key]) => dirtyFields[key as keyof ProductFormData])
      );
      if (image !== product.image) changed.image = image;
      onSaved(Object.keys(changed).length > 0 ? await adminService.updateProduct(token, product._id, changed) : product);
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="overflow-y-auto p-6">
      <div className="mb-5 flex items-center gap-5">
        <div className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-sm bg-tint text-forest">
          {image ? <Image src={image} alt="Product photo" fill sizes="96px" className="object-cover" /> : <Icon name="leaf" className="size-8" />}
        </div>
        <div>
          <label htmlFor="product-photo" className={labelClass}>
            Photo
          </label>
          <input id="product-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={handlePhoto} className="w-full text-sm text-muted" />
          <p role="status" className={`mt-1 text-xs ${imageError ? "text-danger" : "text-muted"}`}>
            {imageError ?? (uploading ? "Uploading…" : "JPG, PNG or WebP, up to 5 MB.")}
          </p>
        </div>
      </div>

      <div className="grid gap-x-6 sm:grid-cols-2">
        <FormField id="product-name" label="Name" error={errors.name?.message} {...register("name")} />
        <div className="mb-4">
          <label htmlFor="product-category" className={labelClass}>
            Category
          </label>
          <select id="product-category" className="field" {...register("category")}>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1.5 text-sm text-danger">{errors.category.message}</p>}
        </div>
        <FormField id="product-price" label="Price (NPR)" type="number" min={1} error={errors.price?.message} {...register("price", { valueAsNumber: true })} />
        <FormField id="product-stock" label="Number in stock" type="number" min={0} error={errors.stock?.message} {...register("stock", { valueAsNumber: true })} />
      </div>
      <div className="mb-4">
        <label htmlFor="product-description" className={labelClass}>
          Short description
        </label>
        <textarea id="product-description" rows={3} maxLength={500} aria-invalid={Boolean(errors.description)} className="field py-2.5" {...register("description")} />
        {errors.description && <p className="mt-1 text-sm text-danger">{errors.description.message}</p>}
      </div>
      <div className="grid gap-x-6 sm:grid-cols-2">
        <FormField id="product-light" label="Light (optional)" placeholder="Bright, indirect light" error={errors.light?.message} {...register("light")} />
        <FormField id="product-water" label="Water (optional)" placeholder="About once a week" error={errors.water?.message} {...register("water")} />
      </div>
      <label className="mb-5 flex items-center gap-2.5 text-sm">
        <input type="checkbox" className="size-4 accent-solid" {...register("featured")} />
        Show this first in the shop
      </label>
      {errors.root && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting || uploading}>
        {isSubmitting ? "Saving…" : product ? "Save changes" : "Add product"}
      </Button>
    </form>
  );
}
