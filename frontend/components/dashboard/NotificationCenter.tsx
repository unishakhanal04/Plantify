"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { notificationService } from "../../services/notification.service";
import { Notification } from "../../types/notification.types";
import Button from "../common/Button";

const destination = (item: Notification) => item.relatedType === "plant" && item.relatedId ? `/dashboard/plants/${item.relatedId}` : item.relatedType === "order" && item.relatedId ? `/orders/${item.relatedId}` : "/shop";

export default function NotificationCenter({ token }: { token: string }) {
  const [list, setList] = useState<{ items: Notification[]; totalPages: number } | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    notificationService.list(token, page, controller.signal).then((result) => { setError(false); setList({ items: result.items, totalPages: result.meta.totalPages }); }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt, page, token]);

  const markRead = async (item: Notification) => { if (item.readAt) return; await notificationService.markRead(token, item._id); setList((current) => current && { ...current, items: current.items.map((entry) => entry._id === item._id ? { ...entry, readAt: new Date().toISOString() } : entry) }); };
  const markAll = async () => { await notificationService.markAllRead(token); setList((current) => current && { ...current, items: current.items.map((item) => ({ ...item, readAt: new Date().toISOString() })) }); };
  const dismiss = async (item: Notification) => { await notificationService.dismiss(token, item._id); setList((current) => current && { ...current, items: current.items.filter((entry) => entry._id !== item._id) }); };

  return <main className="shell pb-16 pt-12"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-sage">Your updates</p><h1 className="headline mt-1">Notifications</h1><p className="mt-2 text-muted">Care reminders and updates from your Plantify account.</p></div><Button variant="outline" disabled={!list?.items.some((item) => !item.readAt)} onClick={() => void markAll()}>Mark all as read</Button></div>{error ? <div role="alert" className="mt-8 rounded-lg border border-line bg-surface p-8"><p className="mb-5 text-muted">We could not load your notifications.</p><Button onClick={() => setAttempt((value) => value + 1)}>Try again</Button></div> : !list ? <div role="status" className="mt-8 rounded-lg border border-line bg-surface p-8 text-muted">Loading notifications…</div> : list.items.length === 0 ? <div className="mt-8 rounded-lg border border-line bg-tint p-8 text-center"><h2 className="font-display text-2xl text-forest">You&apos;re all caught up</h2><p className="mt-2 text-muted">New care and order updates will appear here when they are available.</p></div> : <ul className="mt-8 space-y-3">{list.items.map((item) => <li key={item._id} className={`rounded-lg border border-line p-4 ${item.readAt ? "bg-surface" : "bg-tint"}`}><div className="flex items-start gap-4"><span aria-hidden="true" className={`mt-1 size-2 shrink-0 rounded-full ${item.readAt ? "bg-line" : "bg-terracotta"}`} /><div className="min-w-0 flex-1"><Link href={destination(item)} onClick={() => void markRead(item)} className="font-semibold text-forest hover:underline">{item.title}</Link><p className="mt-1 text-sm text-muted">{item.message}</p><p className="mt-2 text-xs text-muted">{item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}</p></div><div className="flex shrink-0 gap-3 text-xs"><button type="button" onClick={() => void markRead(item)} className="font-semibold text-forest underline underline-offset-4">{item.readAt ? "Read" : "Mark read"}</button><button type="button" onClick={() => void dismiss(item)} className="text-muted underline underline-offset-4">Dismiss</button></div></div></li>)}</ul>}{list && list.totalPages > 1 && <div className="mt-8 flex justify-center gap-4"><Button variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</Button><span className="py-3 text-sm text-muted">Page {page} of {list.totalPages}</span><Button variant="outline" disabled={page >= list.totalPages} onClick={() => setPage((value) => value + 1)}>Next</Button></div>}</main>;
}
