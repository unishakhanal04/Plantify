import type { Metadata } from "next";
import AdminProducts from "../../../components/admin/AdminProducts";

export const metadata: Metadata = { title: "Admin products" };

export default async function Page({ searchParams }: { searchParams: Promise<{ search?: string | string[] }> }) {
  const { search } = await searchParams;
  return <AdminProducts search={typeof search === "string" ? search : undefined} />;
}
