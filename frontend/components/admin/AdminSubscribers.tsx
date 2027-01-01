"use client";

import { FormEvent, useEffect, useState } from "react";
import { formatDate } from "../../lib/format";
import { adminService } from "../../services/admin.service";
import { SubscriberList } from "../../types/admin.types";
import Button from "../common/Button";
import AdminShell from "./AdminShell";
import LoadState from "./LoadState";

function Subscribers({ token }: { token: string }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState<SubscriberList | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    adminService
      .getSubscribers(token, { search, page }, controller.signal)
      .then(setList)
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [token, search, page, attempt]);

  const show = (nextPage: number, nextSearch = search) => {
    setSearch(nextSearch);
    setPage(nextPage);
    setList(null);
    setError(null);
    setAttempt((current) => current + 1);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    show(1, String(new FormData(event.currentTarget).get("search") ?? "").trim());
  };

  const total = list?.meta.total ?? 0;
  const pages = list ? Math.max(1, Math.ceil(total / list.meta.limit)) : 1;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="text-muted">
          {list && !error && `${total} ${total === 1 ? "subscriber" : "subscribers"}${search ? ` matching “${search}”` : ""}`}
        </p>
        <form role="search" onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <input name="search" type="search" aria-label="Search subscribers" maxLength={80} autoComplete="off" placeholder="Search by email" className="field min-w-0 flex-1 sm:w-64" />
          <Button type="submit">Search</Button>
        </form>
      </div>

      {(!list || error) && <LoadState error={error} onRetry={() => show(page)} />}
      {list && !error && list.items.length === 0 && (
        <p className="rounded-sm bg-surface p-8 text-muted">{search ? "No subscribers match this." : "No subscribers yet. People who join from the homepage will appear here."}</p>
      )}
      {list && !error && list.items.length > 0 && (
        <table className="w-full table-fixed rounded-sm bg-surface text-left">
          <thead>
            <tr className="border-b border-line text-sm text-forest">
              <th scope="col" className="px-4 py-3 font-semibold sm:px-6">Email address</th>
              <th scope="col" className="w-32 px-4 py-3 font-semibold sm:w-48 sm:px-6">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.items.map((subscriber) => (
              <tr key={subscriber._id}>
                <td className="break-words px-4 py-3 sm:px-6">{subscriber.email}</td>
                <td className="px-4 py-3 text-sm text-muted sm:px-6">{formatDate(subscriber.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {list && !error && pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" disabled={page <= 1} onClick={() => show(page - 1)}>
            Previous
          </Button>
          <p className="text-sm text-muted">
            Page {page} of {pages}
          </p>
          <Button variant="outline" disabled={page >= pages} onClick={() => show(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </>
  );
}

export default function AdminSubscribers() {
  return (
    <AdminShell>
      {(token) => (
        <>
          <h1 className="headline">Subscribers</h1>
          <p className="mb-8 mt-2 text-muted">Email addresses saved from the homepage form. Plantify does not send them emails automatically.</p>
          <Subscribers token={token} />
        </>
      )}
    </AdminShell>
  );
}
