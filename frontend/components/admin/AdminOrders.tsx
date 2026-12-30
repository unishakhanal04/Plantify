"use client";

import { FormEvent, useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { formatDate, formatPrice } from "../../lib/format";
import { adminService } from "../../services/admin.service";
import { AdminOrderList } from "../../types/admin.types";
import { Order, OrderStatus } from "../../types/dashboard.types";
import Button from "../common/Button";
import { orderStatusLabel } from "../dashboard/RecentOrders";
import AdminShell from "./AdminShell";
import LoadState from "./LoadState";

const filters: (OrderStatus | "")[] = ["", "processing", "in-transit", "delivered", "cancelled"];

/** Noon, so the date stays the same in the customer's time zone. */
const toDelivery = (date: string) => (date ? new Date(`${date}T12:00:00`).toISOString() : undefined);

/** Today as yyyy-mm-dd in the admin's own time zone, for the date field. */
const today = () => new Date().toLocaleDateString("en-CA");

interface OrderCardProps {
  order: Order;
  busy: boolean;
  onChange: (status: OrderStatus, estimatedDelivery?: string) => void;
}

function OrderCard({ order, busy, onChange }: OrderCardProps) {
  const [date, setDate] = useState("");
  const { address } = order;
  const open = order.status === "processing" || order.status === "in-transit";

  return (
    <li className="rounded-sm bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="font-semibold text-forest">{order.number}</h2>
        <p className="text-sm text-muted">{formatDate(order.placedAt)}</p>
        <span className="rounded-full bg-tint px-3 text-xs font-semibold leading-6 text-forest">{orderStatusLabel[order.status]}</span>
        <p className="font-semibold tabular-nums text-forest">{formatPrice(order.total)}</p>
      </div>

      <div className="mt-4 grid gap-5 border-t border-line pt-4 text-sm leading-[22px] md:grid-cols-2">
        <div>
          <h3 className="font-semibold text-forest">Items</h3>
          <ul>
            {order.items.map((item) => (
              <li key={item.name}>
                {item.quantity} × {item.name}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-muted">Collect {formatPrice(order.total)} in cash on delivery</p>
        </div>
        <address className="break-words not-italic">
          <h3 className="font-semibold text-forest">Deliver to</h3>
          {address.fullName}
          <br />
          {address.street}, {address.location && `${address.location}, `}
          {address.city}
          <br />
          <a href={`tel:+977${address.phone}`} className="text-forest underline underline-offset-4">
            {address.phone}
          </a>
          {address.email && (
            <>
              <br />
              <a href={`mailto:${address.email}`} className="text-forest underline underline-offset-4">
                {address.email}
              </a>
            </>
          )}
          {address.note && <p className="mt-1 text-muted">Note: {address.note}</p>}
        </address>
      </div>

      {open && (
        <div className="mt-5 flex flex-wrap items-end gap-3">
          {order.status === "processing" ? (
            <>
              <label className="text-sm text-muted">
                Arrives on (optional)
                <input type="date" min={today()} value={date} onChange={(event) => setDate(event.target.value)} className="field mt-1 block" />
              </label>
              <Button disabled={busy} onClick={() => onChange("in-transit", toDelivery(date))}>
                Mark In Transit
              </Button>
            </>
          ) : (
            <Button disabled={busy} onClick={() => onChange("delivered")}>
              Mark Delivered
            </Button>
          )}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Cancel order ${order.number}? Its items go back into stock.`)) onChange("cancelled");
            }}
          >
            Cancel order
          </Button>
        </div>
      )}
    </li>
  );
}

function Orders({ token, initialStatus }: { token: string; initialStatus: OrderStatus | "" }) {
  const toast = useToast();
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState<AdminOrderList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    adminService
      .getOrders(token, { status, search, page }, controller.signal)
      .then(setList)
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [token, status, search, page, attempt]);

  const reload = () => {
    setError(null);
    setAttempt((current) => current + 1);
  };

  const show = (next: { status?: OrderStatus | ""; search?: string; page?: number }) => {
    if (next.status !== undefined) setStatus(next.status);
    if (next.search !== undefined) setSearch(next.search);
    setPage(next.page ?? 1);
    setList(null);
    reload();
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    show({ search: String(new FormData(event.currentTarget).get("search") ?? "").trim() });
  };

  const change = async (order: Order, next: OrderStatus, estimatedDelivery?: string) => {
    setBusy(true);
    try {
      const updated = await adminService.changeOrderStatus(token, order._id, next, estimatedDelivery);
      setList((current) => current && { ...current, items: current.items.map((item) => (item._id === updated._id ? updated : item)) });
      toast.success(`${order.number} is now ${orderStatusLabel[next].toLowerCase()}.`);
    } catch (reason) {
      toast.error((reason as Error).message);
      reload();
    } finally {
      setBusy(false);
    }
  };

  const pages = list ? Math.max(1, Math.ceil(list.meta.total / list.meta.limit)) : 1;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={status === item}
              onClick={() => show({ status: item })}
              className="h-10 rounded-sm border border-line bg-surface px-4 text-sm font-medium text-muted hover:border-forest hover:text-forest aria-pressed:border-solid aria-pressed:bg-solid aria-pressed:text-white"
            >
              {item ? orderStatusLabel[item] : "All"}
            </button>
          ))}
        </div>
        <form role="search" onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <input name="search" type="search" aria-label="Search orders" maxLength={80} autoComplete="off" placeholder="Order, name or phone" className="field min-w-0 flex-1 sm:w-64" />
          <Button type="submit">Search</Button>
        </form>
      </div>

      {(!list || error) && <LoadState error={error} onRetry={reload} />}
      {list && !error && list.items.length === 0 && (
        <p className="rounded-sm bg-surface p-8 text-muted">{status || search ? "No orders match this." : "No orders yet. New orders will appear here."}</p>
      )}
      {list && !error && list.items.length > 0 && (
        <ul className="space-y-5">
          {list.items.map((order) => (
            <OrderCard key={order._id} order={order} busy={busy} onChange={(next, date) => change(order, next, date)} />
          ))}
        </ul>
      )}
      {list && !error && pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" disabled={page <= 1} onClick={() => show({ page: page - 1 })}>
            Previous
          </Button>
          <p className="text-sm text-muted">
            Page {page} of {pages}
          </p>
          <Button variant="outline" disabled={page >= pages} onClick={() => show({ page: page + 1 })}>
            Next
          </Button>
        </div>
      )}
    </>
  );
}

export default function AdminOrders({ status }: { status?: string }) {
  return (
    <AdminShell>
      {(token) => (
        <>
          <h1 className="headline mb-8">Orders</h1>
          <Orders key={status} token={token} initialStatus={filters.find((item) => item === status) ?? ""} />
        </>
      )}
    </AdminShell>
  );
}
