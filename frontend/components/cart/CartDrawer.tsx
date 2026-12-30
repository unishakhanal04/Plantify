"use client";

import Image from "../common/ProductImage";
import Link from "next/link";
import { useCart } from "../../contexts/CartContext";
import { formatPrice } from "../../lib/format";
import Button, { buttonClass } from "../common/Button";
import Dialog from "../common/Dialog";
import QuantityControl from "./QuantityControl";

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, subtotal, setQuantity, removeItem } = useCart();

  return (
    <Dialog open={open} onClose={onClose} title="Your cart">
      {items.length === 0 ? (
        <div className="p-6">
          <p className="mb-6 text-muted">Your cart is empty. Add a plant and it will wait for you here.</p>
          <Button onClick={onClose}>Keep browsing</Button>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
            {items.map(({ product, quantity }) => (
              <li key={product._id} className="flex gap-4 py-5">
                <Image src={product.image} alt="" width={80} height={98} className="h-24 w-20 object-cover" />
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-3">
                    <p className="font-medium">{product.name}</p>
                    <p className="whitespace-nowrap font-semibold text-forest">{formatPrice(product.price * quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <QuantityControl name={product.name} quantity={quantity} stock={product.stock} onChange={(next) => setQuantity(product._id, next)} />
                    <button type="button" aria-label={`Remove ${product.name}`} onClick={() => removeItem(product._id)} className="py-2 text-sm text-muted underline underline-offset-4 hover:text-forest">
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-line p-6">
            <p className="mb-4 flex justify-between text-lg">
              <span>Subtotal</span>
              <strong className="text-forest">{formatPrice(subtotal)}</strong>
            </p>
            <Link href="/cart" onClick={onClose} className={buttonClass("solid", "w-full px-6")}>
              View cart
            </Link>
          </div>
        </>
      )}
    </Dialog>
  );
}
