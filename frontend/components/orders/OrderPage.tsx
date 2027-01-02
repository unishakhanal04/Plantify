"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { formatDate } from "../../lib/format";
import { orderService } from "../../services/dashboard.service";
import { plantService } from "../../services/dashboard.service";
import { NewPlant } from "../../types/dashboard.types";
import { Order, PaymentMethod } from "../../types/dashboard.types";
import AuthGate from "../auth/AuthGate";
import Button, { buttonClass } from "../common/Button";
import Icon from "../common/Icon";
import ShopFrame from "../common/ShopFrame";
import { orderStatusLabel } from "../dashboard/RecentOrders";
import OrderLines from "./OrderLines";
import OrderTotals from "./OrderTotals";
import OrderTimeline from "./OrderTimeline";
import AddPlantDialog from "../dashboard/AddPlantDialog";

const paymentLabel: Record<PaymentMethod, string> = { "cash-on-delivery": "Cash on Delivery" };

function OrderDetails({ id, token, justPlaced }: { id: string; token: string; justPlaced: boolean }) {
  const toast = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [plantToAdd, setPlantToAdd] = useState<{ productSlug: string; name: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    orderService
      .getOrder(token, id, controller.signal)
      .then(setOrder)
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [token, id, attempt]);

  if (error) {
    return (
      <div role="alert" className="rounded-sm bg-surface p-8">
        <p className="mb-5">We could not open this order. {error}</p>
        <Button
          onClick={() => {
            setError(null);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!order) {
    return (
      <div role="status" className="h-60 animate-pulse rounded-sm bg-tint">
        <span className="sr-only">Loading your order</span>
      </div>
    );
  }

  const { address } = order;
  // An old confirmation link must not say thank you for an order that was since cancelled.
  const confirming = justPlaced && order.status === "processing";
  const purchasedPlants = order.items.filter((item) => item.productSlug).filter((item, index, items) => items.findIndex((candidate) => candidate.productSlug === item.productSlug) === index);
  const addPurchasedPlant = async (data: NewPlant) => {
    const plant = await plantService.addPlant(token, data);
    setPlantToAdd(null);
    toast.success(`${plant.name} was added to My Plants.`);
  };

  return (
    <>
      {confirming && (
        <span className="mb-4 grid size-12 place-items-center rounded-full bg-solid text-white">
          <Icon name="check" className="size-6" />
        </span>
      )}
      <h1 className="headline">{confirming ? "Thank you, your order is placed" : `Order ${order.number}`}</h1>
      <p className="mt-2 max-w-xl text-muted">
        {confirming ? (
          <>
            Your order number is <strong className="text-forest">{order.number}</strong>. You can follow its status under My Orders.
          </>
        ) : (
          `Placed on ${formatDate(order.placedAt)}`
        )}
      </p>

      {confirming && purchasedPlants.length > 0 && (
        <section aria-labelledby="care-start-title" className="mt-8 rounded-lg border border-line bg-tint p-6">
          <h2 id="care-start-title" className="font-display text-2xl text-forest">Start caring for your new plants</h2>
          <p className="mt-1 text-sm text-muted">Add a purchased plant to My Plants when you are ready. We will ask for its room and personal care schedule.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {purchasedPlants.map((item) => (
              <Button key={item.productSlug} variant="outline" onClick={() => setPlantToAdd({ productSlug: item.productSlug!, name: item.name })}>
                Add {item.name}
              </Button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
        <section aria-labelledby="items-title" className="rounded-sm bg-surface p-6">
          <h2 id="items-title" className="mb-5 font-display text-2xl text-forest">
            Items
          </h2>
          <OrderLines items={order.items} />
          <div className="mt-5 border-t border-line pt-5">
            <OrderTotals subtotal={order.subtotal} delivery={order.deliveryCharge} />
          </div>
        </section>

        <section aria-labelledby="info-title" className="rounded-sm bg-surface p-6">
          <h2 id="info-title" className="mb-5 font-display text-2xl text-forest">
            Delivery
          </h2>
          <dl className="space-y-4">
            <div>
              <dt className="text-sm text-muted">Status</dt>
              <dd className="font-semibold text-forest">{orderStatusLabel[order.status]}</dd>
            </div>
            {order.status === "in-transit" && order.estimatedDelivery && (
              <div>
                <dt className="text-sm text-muted">Arriving</dt>
                <dd>{formatDate(order.estimatedDelivery)}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-muted">Deliver to</dt>
              <dd className="break-words">
                {address.fullName}
                <br />
                {address.street}
                <br />
                {address.location && `${address.location}, `}
                {address.city}
                <br />
                {address.phone}
                {address.email && (
                  <>
                    <br />
                    {address.email}
                  </>
                )}
              </dd>
            </div>
            {address.note && (
              <div>
                <dt className="text-sm text-muted">Note</dt>
                <dd className="break-words">{address.note}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-muted">Payment</dt>
              <dd>{paymentLabel[order.paymentMethod]}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="mt-8">
        <OrderTimeline status={order.status} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/orders" className={buttonClass()}>
          View My Orders
        </Link>
        <Link href="/shop" className={buttonClass("outline")}>
          Continue Shopping
        </Link>
      </div>
      <AddPlantDialog open={plantToAdd !== null} onClose={() => setPlantToAdd(null)} onAdd={addPurchasedPlant} token={token} prefill={plantToAdd ?? undefined} />
    </>
  );
}

export default function OrderPage({ id, justPlaced }: { id: string; justPlaced: boolean }) {
  return (
    <AuthGate>
      {(user, token) => (
        <ShopFrame>
          <OrderDetails key={`${user.id}-${id}`} id={id} token={token} justPlaced={justPlaced} />
        </ShopFrame>
      )}
    </AuthGate>
  );
}
