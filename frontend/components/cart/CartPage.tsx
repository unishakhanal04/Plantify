"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";
import { deliveryCharge, FREE_DELIVERY_FROM } from "../../lib/delivery";
import { formatPrice } from "../../lib/format";
import Button, { buttonClass } from "../common/Button";
import Icon from "../common/Icon";
import ShopFrame from "../common/ShopFrame";
import OrderTotals from "../orders/OrderTotals";
import CartItemRow from "./CartItemRow";

const PRICE_CHANGED = "Some prices have changed since you added these plants. Please check your new total.";

export default function CartPage() {
  const router = useRouter();
  const toast = useToast();
  const { items, count, subtotal, ready, checkStock, setQuantity, removeItem } = useCart();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // The saved cart may be days old, so bring its prices and stock up to date.
  useEffect(() => {
    const controller = new AbortController();
    checkStock(controller.signal)
      .then(({ priceChanged }) => {
        if (priceChanged) setMessage(PRICE_CHANGED);
      })
      .catch(() => {
        // The saved cart still works, and checkout checks the stock again.
      });
    return () => controller.abort();
  }, [checkStock]);

  const delivery = deliveryCharge(subtotal);

  const handleCheckout = async () => {
    setMessage(null);
    setChecking(true);
    try {
      const { valid, priceChanged } = await checkStock();
      if (!valid) setMessage("Some plants are no longer available in the amount you chose. Please check the items marked in your cart.");
      else if (priceChanged) setMessage(PRICE_CHANGED);
      else router.push("/checkout");
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <ShopFrame>
        <h1 className="headline">Your cart</h1>

        {!ready && (
          <div role="status" className="mt-8 h-40 animate-pulse rounded-sm bg-tint">
            <span className="sr-only">Loading your cart</span>
          </div>
        )}

        {ready && items.length === 0 && (
          <div className="mt-8 flex flex-col items-center rounded-sm bg-surface px-6 py-16 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-tint text-forest">
              <Icon name="bag" className="size-7" />
            </span>
            <h2 className="mt-5 font-display text-2xl text-forest">Your cart is empty</h2>
            <p className="mb-6 mt-2 max-w-sm text-muted">Find a plant that suits your room and light, add it to your cart, and it will wait for you here.</p>
            <Link href="/shop" className={buttonClass()}>
              Continue Shopping
            </Link>
          </div>
        )}

        {ready && items.length > 0 && (
          <>
            <p className="mt-2 text-muted">
              {count} {count === 1 ? "item" : "items"}
            </p>
            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
              <ul className="divide-y divide-line rounded-sm bg-surface">
                {items.map((item) => (
                  <CartItemRow
                    key={item.product._id}
                    item={item}
                    disabled={checking}
                    onQuantity={(quantity) => {
                      setMessage(null);
                      setQuantity(item.product._id, quantity);
                    }}
                    onRemove={() => {
                      setMessage(null);
                      removeItem(item.product._id);
                      toast.info(`${item.product.name} was removed from your cart.`);
                    }}
                  />
                ))}
              </ul>

              <section aria-labelledby="summary-title" className="rounded-sm bg-surface p-6 lg:sticky lg:top-28">
                <h2 id="summary-title" className="font-display text-2xl text-forest">
                  Order summary
                </h2>
                <div className="mt-5">
                  <OrderTotals subtotal={subtotal} delivery={delivery} />
                </div>
                {delivery > 0 && <p className="mt-3 text-sm text-muted">Add {formatPrice(FREE_DELIVERY_FROM - subtotal)} more for free delivery.</p>}
                {message && (
                  <p role="alert" className="mt-4 rounded-sm bg-terracotta/25 px-4 py-3 text-sm text-danger">
                    {message}
                  </p>
                )}
                <div className="mt-6 flex flex-col gap-3">
                  <Button disabled={checking} onClick={handleCheckout}>
                    {checking ? "Checking stock…" : "Proceed to Checkout"}
                  </Button>
                  <Link href="/shop" className={buttonClass("outline")}>
                    Continue Shopping
                  </Link>
                </div>
              </section>
            </div>
          </>
        )}
    </ShopFrame>
  );
}
