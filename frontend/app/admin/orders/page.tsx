import type { Metadata } from "next";
import AdminOrders from "../../../components/admin/AdminOrders";

export const metadata: Metadata = { title: "Admin orders" };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  const { status } = await searchParams;
  return <AdminOrders status={typeof status === "string" ? status : undefined} />;
}
