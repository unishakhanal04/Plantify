"use client";

import AuthGate from "../auth/AuthGate";
import Dashboard from "./Dashboard";

export default function DashboardGate() {
  return <AuthGate>{(user, token) => <Dashboard key={user.id} user={user} token={token} />}</AuthGate>;
}
