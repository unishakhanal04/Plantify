"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminService } from "../../services/admin.service";
import { CustomerList } from "../../types/admin.types";
import { formatDate } from "../../lib/format";
import Button from "../common/Button";
import AdminShell from "./AdminShell";
import LoadState from "./LoadState";

function Customers({ token }: { token: string }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [list, setList] = useState<CustomerList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    adminService.getCustomers(token, { search: query, page }, controller.signal).then(setList).catch((reason: Error) => {
      if (!controller.signal.aborted) setError(reason.message);
    });
    return () => controller.abort();
  }, [token, query, page, attempt]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuery(search.trim());
    setPage(1);
    setList(null);
    setError(null);
    setAttempt((current) => current + 1);
  };

  const pages = list ? Math.max(1, Math.ceil(list.meta.total / list.meta.limit)) : 1;
  return (
    <>
      <form role="search" onSubmit={submit} className="mb-6 flex w-full gap-2 sm:w-auto">
        <input name="customer-search" type="search" aria-label="Search customers" value={search} onChange={(event) => setSearch(event.target.value)} maxLength={80} placeholder="Search by name or email" className="field min-w-0 flex-1 sm:w-80" />
        <Button type="submit" variant="outline">Search</Button>
      </form>
      {(!list || error) && <LoadState error={error} onRetry={() => { setError(null); setAttempt((current) => current + 1); }} />}
      {list && !error && (
        <>
          <p role="status" className="mb-4 text-muted">{list.meta.total} {list.meta.total === 1 ? "customer" : "customers"}</p>
          {list.items.length === 0 ? <p className="rounded-sm bg-surface p-8 text-muted">No customers match this search.</p> : (
            <div className="overflow-x-auto rounded-sm border border-line">
              <table className="w-full min-w-[680px] bg-surface text-left text-sm">
                <thead className="border-b border-line text-xs text-muted"><tr><th className="px-4 py-3 font-medium">Customer</th><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Care notes</th><th className="px-4 py-3 font-medium">Registered</th></tr></thead>
                <tbody>{list.items.map((customer) => <tr key={customer._id} className="border-b border-line last:border-0"><td className="px-4 py-4 font-semibold text-forest">{customer.fullName}</td><td className="px-4 py-4">{customer.email}</td><td className="px-4 py-4 text-muted">{customer.careNotes ? "Interested" : "Not interested"}</td><td className="px-4 py-4 text-muted">{customer.createdAt ? formatDate(customer.createdAt) : "—"}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          {pages > 1 && <div className="mt-8 flex items-center justify-center gap-4"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm text-muted">Page {page} of {pages}</span><Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button></div>}
        </>
      )}
    </>
  );
}

export default function AdminCustomers() {
  return <AdminShell>{(token) => <><h1 className="headline mb-8">Customers</h1><Customers token={token} /></>}</AdminShell>;
}
