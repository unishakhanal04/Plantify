"use client";

import Image from "../common/ProductImage";
import { useWishlist } from "../../contexts/WishlistContext";
import { formatPrice } from "../../lib/format";
import { Product } from "../../types/product.types";
import AddToBagButton from "../cart/AddToBagButton";
import Dialog from "../common/Dialog";
import Icon from "../common/Icon";

export default function ProductDetails({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { isSaved, toggle } = useWishlist();
  const saved = product !== null && isSaved(product._id);
  const facts = product
    ? [
        ["Light", product.light],
        ["Water", product.water],
        ["Pets", product.petSafe === undefined ? undefined : product.petSafe ? "Safe for cats and dogs" : "Keep away from pets"],
        ["Availability", product.stock === 0 ? "Sold out" : `${product.stock} in stock`],
      ].filter(([, value]) => value)
    : [];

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
            <dl className="my-6 divide-y divide-line border-y border-line text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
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
