"use client";

import Image from "../common/ProductImage";
import { useWishlist } from "../../contexts/WishlistContext";
import { formatPrice } from "../../lib/format";
import { Product } from "../../types/product.types";
import AddToBagButton from "../cart/AddToBagButton";
import Dialog from "../common/Dialog";
import Icon from "../common/Icon";
import StandardCareGuide from "./StandardCareGuide";
import { plantCareGuideService } from "../../services/plant-care-guide.service";
import { PlantCareGuide } from "../../types/plant-care-guide.types";
import { useEffect, useState } from "react";

export default function ProductDetails({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const [careState, setCareState] = useState<{ slug: string; guide: PlantCareGuide | null; error: string | null }>({ slug: "", guide: null, error: null });
  const { isSaved, toggle } = useWishlist();
  const saved = product !== null && isSaved(product._id);
  const availability = product ? (product.stock === 0 ? "Sold out" : `${product.stock} in stock`) : "";

  useEffect(() => {
    if (!product) return;
    const controller = new AbortController();
    plantCareGuideService.getCachedByProductSlug(product.slug, controller.signal).then((guide) => {
      setCareState({ slug: product.slug, guide, error: null });
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      setCareState({ slug: product.slug, guide: null, error: (reason as Error).message });
    });
    return () => controller.abort();
  }, [product]);

  const currentGuide = product && careState.slug === product.slug ? careState.guide : null;
  const guideLoading = Boolean(product && careState.slug !== product.slug);
  const guideError = product && careState.slug === product.slug ? careState.error : null;

  return (
    <Dialog open={product !== null} onClose={onClose} title={product?.name ?? "Plant details"} variant="modal">
      {product && (
        <div className="grid gap-6 overflow-y-auto p-6 sm:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm sm:aspect-[4/5]">
            <Image src={product.image} alt={product.name} fill sizes="(min-width: 640px) 350px, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col">
            <p className="text-xl font-semibold text-forest">{formatPrice(product.price)}</p>
            <p className="mt-3 text-muted">{product.description}</p>
            <p className="my-6 border-y border-line py-3 text-sm text-muted">
              Availability: <span className="font-semibold text-forest">{availability}</span>
            </p>
            <StandardCareGuide product={product} guide={currentGuide} loading={guideLoading} error={guideError} />
            <div className="mt-auto flex flex-col gap-2">
              <AddToBagButton product={product} variant="solid" />
              <button type="button" aria-pressed={saved} onClick={() => toggle(product)} className="flex h-11 items-center justify-center gap-2 text-sm font-semibold text-forest hover:underline">
                <Icon name="heart" filled={saved} /> {saved ? "Saved" : "Save for later"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
