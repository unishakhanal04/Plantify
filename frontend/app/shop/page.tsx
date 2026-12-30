import type { Metadata } from "next";
import { Suspense } from "react";
import Shop from "../../components/shop/Shop";

export const metadata: Metadata = {
  title: "Shop plants",
  description: "Browse indoor plants, succulents, flowering and outdoor plants, pots and planters.",
};

export default function ShopPage() {
  return (
    <Suspense>
      <Shop />
    </Suspense>
  );
}
