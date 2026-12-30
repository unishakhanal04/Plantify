import Image from "../common/ProductImage";
import { formatPrice } from "../../lib/format";
import { Product } from "../../types/product.types";

export default function ProductCard({ product, onView }: { product: Product; onView: (product: Product) => void }) {
  const soldOut = product.stock === 0;

  return (
    <article>
      <button type="button" onClick={() => onView(product)} aria-label={`View ${product.name}, ${formatPrice(product.price)}${soldOut ? ", sold out" : ""}`} className="group flex w-full flex-col gap-2 rounded-sm">
        <span className="relative block h-56 w-full overflow-hidden rounded-sm bg-surface sm:h-64 2xl:aspect-square 2xl:h-auto">
          <Image src={product.image} alt="" fill sizes="(min-width: 1536px) 385px, (min-width: 1024px) 262px, 50vw" className={`object-cover transition-transform duration-[250ms] group-hover:scale-105 ${soldOut ? "opacity-60" : ""}`} />
        </span>
        <span className="flex w-full flex-col items-center gap-1 pt-1 text-center">
          <span className="text-sm font-semibold tabular-nums text-forest">{soldOut ? "Sold out" : formatPrice(product.price)}</span>
          <span className="text-muted">{product.name}</span>
        </span>
      </button>
    </article>
  );
}
