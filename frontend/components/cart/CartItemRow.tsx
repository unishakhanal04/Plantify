import Image from "../common/ProductImage";
import { CartItem } from "../../contexts/CartContext";
import { formatPrice } from "../../lib/format";
import QuantityControl from "./QuantityControl";

interface CartItemRowProps {
  item: CartItem;
  disabled: boolean;
  onQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export default function CartItemRow({ item: { product, quantity }, disabled, onQuantity, onRemove }: CartItemRowProps) {
  const soldOut = product.stock === 0;
  const tooMany = !soldOut && quantity > product.stock;

  return (
    <li className="flex gap-4 p-4 sm:gap-6 sm:p-6">
      <Image src={product.image} alt={product.name} width={112} height={112} className={`size-20 shrink-0 rounded-sm object-cover sm:size-28 ${soldOut ? "opacity-60" : ""}`} />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex flex-wrap justify-between gap-x-6">
          <div className="min-w-0">
            <h2 className="font-semibold text-forest">{product.name}</h2>
            <p className="text-sm text-muted">{formatPrice(product.price)} each</p>
          </div>
          <p className="font-semibold tabular-nums text-forest">{formatPrice(product.price * quantity)}</p>
        </div>

        {soldOut && <p className="text-sm text-danger">This is sold out. Please remove it to continue.</p>}
        {tooMany && (
          <p className="text-sm text-danger">
            Only {product.stock} left.{" "}
            <button type="button" disabled={disabled} onClick={() => onQuantity(product.stock)} className="font-semibold underline underline-offset-4">
              Change to {product.stock}
            </button>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {soldOut ? <span /> : <QuantityControl name={product.name} quantity={quantity} stock={product.stock} min={1} disabled={disabled} onChange={onQuantity} />}
          <button type="button" disabled={disabled} aria-label={`Remove ${product.name}`} onClick={onRemove} className="py-2 text-sm text-muted underline underline-offset-4 hover:text-forest">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
