"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDate, formatPrice } from "../../lib/format";
import { orderService } from "../../services/dashboard.service";
import { Order } from "../../types/dashboard.types";
import AuthGate from "../auth/AuthGate";
import Button, { buttonClass } from "../common/Button";
import ShopFrame from "../common/ShopFrame";
import { orderStatusLabel } from "../dashboard/RecentOrders";
import OrderLines from "./OrderLines";

function OrderCard({ order }: { order: Order }) {
  return (
    <li className="rounded-sm bg-surface p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line pb-4">
        <div>
          <h2 className="font-semibold text-forest">Order {order.number}</h2>
          <p className="text-sm text-muted">Placed on {formatDate(order.placedAt)}</p>
        </div>
        <span className="rounded-full bg-tint px-3 text-xs font-semibold leading-6 text-forest">{orderStatusLabel[order.status]}</span>
      </div>
      <OrderLines items={order.items} />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <p className="text-lg font-semibold tabular-nums text-forest">Total {formatPrice(order.total)}</p>
        <Link href={`/orders/${order._id}`} aria-label={`View order ${order.number}`} className={buttonClass("outline")}>
          View order
        </Link>
      </div>
    </li>
  );
}

function Orders({ token }: { token: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    orderService
      .getOrders(token, controller.signal)
      .then(setOrders)
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [token, attempt]);

  if (error) {
    return (
      <div role="alert" className="rounded-sm bg-surface p-8">
        <p className="mb-5">We could not load your orders. {error}</p>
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

  if (!orders) {
    return (
      <div role="status" className="h-60 animate-pulse rounded-sm bg-tint">
        <span className="sr-only">Loading your orders</span>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-sm bg-surface px-6 py-16 text-center">
        <h2 className="font-display text-2xl text-forest">No orders yet</h2>
        <p className="mb-6 mt-2 text-muted">Your orders will appear here after you buy something.</p>
        <Link href="/shop" className={buttonClass()}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-6">
      {orders.map((order) => (
        <OrderCard key={order._id} order={order} />
      ))}
    </ul>
  );
}

export default function OrderHistory() {
  return (
    <AuthGate>
      {(user, token) => (
        <ShopFrame>
          <h1 className="headline mb-8">My Orders</h1>
          <Orders key={user.id} token={token} />
        </ShopFrame>
      )}
    </AuthGate>
  );
}
