import type { Metadata } from "next";
import OrderPage from "../../../components/orders/OrderPage";

export const metadata: Metadata = { title: "Your order" };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { placed } = await searchParams;
  return <OrderPage id={id} justPlaced={placed === "1"} />;
}
