"use client";

import { useRouter } from "next/navigation";
import Footer from "../home/Footer";
import Header from "../home/Header";

/** Shop header and footer for the cart, checkout and order pages. */
export default function ShopFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <div className="flex min-h-screen flex-col">
      <Header page="cart" onSearch={(term) => router.push(term ? `/shop?search=${encodeURIComponent(term)}` : "/shop")} />
      <main className="shell flex-1 py-12">{children}</main>
      <Footer />
    </div>
  );
}
