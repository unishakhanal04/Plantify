"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "../../lib/format";
import { adminService } from "../../services/admin.service";
import { AdminOverviewData } from "../../types/admin.types";
import Icon, { IconName } from "../common/Icon";
import AdminShell from "./AdminShell";
import LoadState from "./LoadState";

function Overview({ token }: { token: string }) {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    adminService
      .getOverview(token, controller.signal)
      .then(setData)
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [token, attempt]);

  if (!data) {
    return (
      <LoadState
        error={error}
        onRetry={() => {
          setError(null);
          setAttempt(attempt + 1);
        }}
      />
    );
  }

  const stats: { label: string; value: React.ReactNode; note: string; icon: IconName; href?: string }[] = [
    { label: "Orders to send", value: data.processing, note: "Waiting to leave the shop", icon: "box", href: "/admin/orders?status=processing" },
    { label: "In transit", value: data.inTransit, note: "On the way to customers", icon: "truck", href: "/admin/orders?status=in-transit" },
    { label: "Sales delivered", value: formatPrice(data.deliveredSales), note: `${data.delivered} delivered ${data.delivered === 1 ? "order" : "orders"}`, icon: "bag" },
    { label: "Customers", value: data.customers, note: "Registered accounts", icon: "user" },
  ];

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="relative flex min-h-32 items-center justify-between gap-4 rounded-sm bg-surface px-6 py-5">
            <div className="min-w-0">
              <p className="text-sm text-muted">
                {stat.href ? (
                  <Link href={stat.href} className="card-link after:absolute after:inset-0 hover:underline">
                    {stat.label}
                  </Link>
                ) : (
                  stat.label
                )}
              </p>
              <p className="mt-1 font-display text-[26px] leading-9 text-forest">{stat.value}</p>
              <p className="text-xs text-muted">{stat.note}</p>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tint text-forest">
              <Icon name={stat.icon} />
            </span>
          </li>
        ))}
      </ul>

      <section aria-labelledby="low-title" className="mt-10">
        <h2 id="low-title" className="mb-4 font-display text-2xl text-forest">
          Running low
        </h2>
        {data.lowStock.length === 0 ? (
          <p className="rounded-sm bg-surface p-6 text-muted">Every product has more than 5 in stock.</p>
        ) : (
          <ul className="divide-y divide-line rounded-sm bg-surface">
            {data.lowStock.map((product) => (
              <li key={product._id} className="flex items-center justify-between gap-4 px-6 py-4">
                <p className="font-medium text-forest">{product.name}</p>
                <div className="flex items-center gap-5">
                  <p className="text-sm text-danger">{product.stock === 0 ? "Sold out" : `${product.stock} left`}</p>
                  <Link href={`/admin/products?search=${encodeURIComponent(product.name)}`} className="text-sm font-semibold text-forest underline underline-offset-4">
                    Update
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function AdminOverview() {
  return (
    <AdminShell>
      {(token) => (
        <>
          <h1 className="headline mb-8">Shop overview</h1>
          <Overview token={token} />
        </>
      )}
    </AdminShell>
  );
}
