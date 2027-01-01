"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useCart } from "../../contexts/CartContext";
import { deliveryCharge } from "../../lib/delivery";
import { CheckoutFormData, checkoutSchema } from "../../schemas/checkout.schema";
import { ApiError } from "../../services/api-client";
import { orderService } from "../../services/dashboard.service";
import { AuthUser } from "../../types/auth.types";
import AuthGate from "../auth/AuthGate";
import FormField from "../auth/FormField";
import Button, { buttonClass } from "../common/Button";
import ShopFrame from "../common/ShopFrame";
import OrderLines from "../orders/OrderLines";
import OrderTotals from "../orders/OrderTotals";

/** One id per visit to this page, so pressing the button twice cannot place two orders. */
const createRequestId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");

function CheckoutForm({ user, token }: { user: AuthUser; token: string }) {
  const router = useRouter();
  const { items, subtotal, checkStock, clear } = useCart();
  const [requestId] = useState(createRequestId);
  const [placed, setPlaced] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { fullName: user.fullName, email: user.email, phone: "", city: "", location: "", street: "", note: "" },
  });

  useEffect(() => {
    const controller = new AbortController();
    checkStock(controller.signal).catch(() => {
      // Placing the order checks everything again on the server.
    });
    return () => controller.abort();
  }, [checkStock]);

  const delivery = deliveryCharge(subtotal);
  const blocked = items.some(({ product, quantity }) => quantity > product.stock);

  const onSubmit = async (address: CheckoutFormData) => {
    try {
      const order = await orderService.placeOrder(token, {
        requestId,
        expectedTotal: subtotal + delivery,
        items: items.map(({ product, quantity }) => ({ productId: product._id, quantity })),
        address,
      });
      setPlaced(true);
      clear();
      router.replace(`/orders/${order._id}?placed=1`);
    } catch (error) {
      setError("root", { message: (error as Error).message });
      // Stock or prices changed: show the new amounts.
      if (error instanceof ApiError && error.status === 409) await checkStock().catch(() => undefined);
    }
  };

  if (placed) {
    return (
      <p role="status" className="py-24 text-center text-muted">
        Your order is placed. Opening your confirmation…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-sm bg-surface px-6 py-16 text-center">
        <h1 className="headline">Nothing to check out yet</h1>
        <p className="mb-6 mt-2 text-muted">Your cart is empty. Add a plant first, then come back here.</p>
        <Link href="/shop" className={buttonClass()}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="headline">Checkout</h1>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-6">
          <section aria-labelledby="delivery-title" className="rounded-sm bg-surface p-6">
            <h2 id="delivery-title" className="mb-5 font-display text-2xl text-forest">
              Delivery details
            </h2>
            <div className="grid gap-x-6 sm:grid-cols-2">
              <FormField id="fullName" label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
              <FormField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
              <FormField id="phone" label="Contact number" type="tel" autoComplete="tel" placeholder="98XXXXXXXX" hint="Used for questions about your delivery." error={errors.phone?.message} {...register("phone")} />
              <FormField id="street" label="Delivery address" autoComplete="street-address" placeholder="House number and street" error={errors.street?.message} {...register("street")} />
              <FormField id="city" label="City" autoComplete="address-level2" placeholder="Kathmandu" error={errors.city?.message} {...register("city")} />
              <FormField id="location" label="Area or landmark" placeholder="Near the main gate" error={errors.location?.message} {...register("location")} />
            </div>
            <FormField id="note" label="Delivery note (optional)" placeholder="Anything our rider should know" error={errors.note?.message} {...register("note")} />
          </section>

          <section aria-labelledby="payment-title" className="rounded-sm bg-surface p-6">
            <h2 id="payment-title" className="mb-4 font-display text-2xl text-forest">
              Payment
            </h2>
            <p className="font-semibold text-forest">Cash on delivery</p>
            <p className="text-muted">Pay in cash when your plants arrive. You pay nothing now.</p>
          </section>
        </div>

        <section aria-labelledby="order-title" className="rounded-sm bg-surface p-6 lg:sticky lg:top-28">
          <div className="mb-5 flex items-baseline justify-between gap-4">
            <h2 id="order-title" className="font-display text-2xl text-forest">
              Your order
            </h2>
            <Link href="/cart" className="text-sm font-medium text-forest underline underline-offset-4">
              Edit cart
            </Link>
          </div>
          <OrderLines items={items.map(({ product, quantity }) => ({ name: product.name, image: product.image, price: product.price, quantity }))} />
          <div className="mt-5 border-t border-line pt-5">
            <OrderTotals subtotal={subtotal} delivery={delivery} />
          </div>
          {(errors.root || blocked) && (
            <p role="alert" className="mt-4 rounded-sm bg-terracotta/25 px-4 py-3 text-sm text-danger">
              {errors.root?.message ?? "Some plants are not available in the amount you chose. Please edit your cart."}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting || blocked} className="mt-6 w-full">
            {isSubmitting ? "Placing your order…" : "Place Order"}
          </Button>
        </section>
      </form>
    </>
  );
}

export default function Checkout() {
  return (
    <AuthGate>
      {(user, token) => (
        <ShopFrame>
          <CheckoutForm key={user.id} user={user} token={token} />
        </ShopFrame>
      )}
    </AuthGate>
  );
}
