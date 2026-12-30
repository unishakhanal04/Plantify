import type { Metadata } from "next";
import DashboardGate from "../../components/dashboard/DashboardGate";

export const metadata: Metadata = { title: "My dashboard" };

export default function DashboardPage() {
  return <DashboardGate />;
}
