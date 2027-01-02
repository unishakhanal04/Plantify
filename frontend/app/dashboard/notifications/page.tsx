"use client";

import AuthGate from "../../../components/auth/AuthGate";
import DashboardHeader from "../../../components/dashboard/DashboardHeader";
import NotificationCenter from "../../../components/dashboard/NotificationCenter";

export default function NotificationsPage() {
  return <AuthGate>{(user, token) => <div className="min-h-screen"><DashboardHeader user={user} search="" onSearch={() => undefined} token={token} /><NotificationCenter token={token} /></div>}</AuthGate>;
}
