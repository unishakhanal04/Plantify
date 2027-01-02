import Image from "../common/ProductImage";
import { formatPrice } from "../../lib/format";
import { Product } from "../../types/product.types";
import AddToBagButton from "../cart/AddToBagButton";
import Button from "../common/Button";

export default function ShopProductCard({ product, onView, recommendation }: { product: Product; onView: (product: Product) => void; recommendation?: string }) {
  return (
    <li className="group flex flex-col overflow-hidden rounded-sm bg-surface">
      <div className="relative h-64 overflow-hidden bg-tint sm:h-56 2xl:aspect-[7/6] 2xl:h-auto">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1536px) 385px, (min-width: 1280px) 262px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={`object-cover transition-transform duration-[250ms] group-hover:scale-105 ${product.stock === 0 ? "opacity-60" : ""}`}
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        {recommendation && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-sage">{recommendation}</p>}
        <h2 className="font-semibold leading-6 text-forest">{product.name}</h2>
        <p className="text-sm font-semibold tabular-nums text-forest">{formatPrice(product.price)}</p>
        <p className="mb-4 mt-1.5 line-clamp-2 text-sm leading-[22px] text-muted">{product.description}</p>
        <div className="mt-auto grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={() => onView(product)} aria-label={`View details for ${product.name}`} className="whitespace-nowrap !px-1 !text-[13px]">
            View Details
          </Button>
          <AddToBagButton product={product} variant="solid" className="whitespace-nowrap !px-1 !text-[13px]" />
        </div>
      </div>
    </li>
  );
}
