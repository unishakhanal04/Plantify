import type { Metadata } from "next";
import AdminSubscribers from "../../../components/admin/AdminSubscribers";

export const metadata: Metadata = { title: "Admin subscribers" };

export default function Page() {
  return <AdminSubscribers />;
}
