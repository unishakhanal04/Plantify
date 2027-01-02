import type { Metadata } from "next";
import Link from "next/link";
import AuthGate from "../../../components/auth/AuthGate";
import CareCalendar from "../../../components/dashboard/CareCalendar";

export const metadata: Metadata = { title: "Care calendar" };

export default function CareCalendarPage() {
  return <AuthGate>{(_user, token) => <div className="min-h-screen"><main className="shell pb-16 pt-8"><Link href="/dashboard" className="text-sm font-semibold text-forest underline underline-offset-4">← Back to dashboard</Link><div className="mt-6"><CareCalendar token={token} /></div></main></div>}</AuthGate>;
}
