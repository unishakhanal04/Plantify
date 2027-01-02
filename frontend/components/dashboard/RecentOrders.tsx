import Image from "../common/ProductImage";
import Link from "next/link";
import { formatDate, formatPrice } from "../../lib/format";
import { Order, OrderStatus } from "../../types/dashboard.types";

export const orderStatusLabel: Record<OrderStatus, string> = {
  processing: "Processing",
  "in-transit": "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** The rest are on the My Orders page. */
const SHOWN = 5;

const itemsText = (order: Order) =>
  order.items.map((item) => (item.quantity > 1 ? `${item.name} × ${item.quantity}` : item.name)).join(" + ");

export default function RecentOrders({ orders }: { orders: Order[] }) {
  return (
    <section id="orders" aria-labelledby="orders-title" className="scroll-mt-28">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="orders-title" className="font-display text-2xl text-forest">
          Recent Orders
        </h2>
        <Link href="/orders" className="text-sm font-medium text-forest hover:underline">
          View all orders
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="rounded-lg bg-surface p-6 text-muted">You have no orders yet. They will appear here after you buy something.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[620px] bg-surface text-left text-sm">
            <thead className="text-xs text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Order</th>
                <th scope="col" className="px-4 py-3 font-medium">Items</th>
                <th scope="col" className="px-4 py-3 font-medium">Date</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="bg-surface">
              {orders.slice(0, SHOWN).map((order) => (
                <tr key={order._id} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-forest">
                    <Link href={`/orders/${order._id}`} className="underline underline-offset-4">
                      {order.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-3">
                      <Image src={order.items[0].image} alt="" width={40} height={40} className="size-10 shrink-0 rounded-sm object-cover" />
                      {itemsText(order)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(order.placedAt)}</td>
                  <td className="px-4 py-3">
                    <span className="whitespace-nowrap rounded-full bg-tint px-2.5 py-1 text-xs font-medium text-forest">{orderStatusLabel[order.status]}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-forest">{formatPrice(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
