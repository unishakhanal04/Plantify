"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { featuredInStock, ProductRecommendation, rankProductsForUser } from "../../lib/recommendations";
import { productService } from "../../services/product.service";
import { Product } from "../../types/product.types";
import Button from "../common/Button";
import ProductDetails from "../home/ProductDetails";
import ShopProductCard from "./ShopProductCard";

export default function PersonalisedRecommendations() {
  const { user, ready } = useAuth();
  const [recommendations, setRecommendations] = useState<ProductRecommendation[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [viewed, setViewed] = useState<Product | null>(null);
  const requestKey = `${user?.id ?? "guest"}:${attempt}`;

  useEffect(() => {
    if (!ready || !user) return;
    const controller = new AbortController();
    productService.getProducts({ sort: "featured", limit: 200 }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setFeatured(featuredInStock(result.items));
        setRecommendations(user ? rankProductsForUser(result.items, user) : []);
        setErrorKey(null);
        setLoadedKey(requestKey);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setErrorKey(requestKey);
        setLoadedKey(requestKey);
      });
    return () => controller.abort();
  }, [ready, requestKey, user]);

  if (!ready) return null;
  if (!user) {
    return <section aria-labelledby="recommendations-title" className="mb-10 rounded-lg border border-line bg-tint/60 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 id="recommendations-title" className="font-display text-2xl text-forest">Make plant shopping more personal</h2><p className="mt-1 text-sm text-muted">Create an account to save plant interests and receive more relevant picks while you browse.</p></div><Link href="/register" className="inline-flex h-10 items-center rounded-sm bg-solid px-4 text-sm font-semibold text-white hover:bg-solid-hover">Create an account</Link></div></section>;
  }

  const hasPreferences = Boolean(user.plantInterests?.length || user.preferredLight || user.petFriendlyOnly);
  if (loadedKey !== requestKey) return <section aria-labelledby="recommendations-title" className="mb-10 rounded-lg border border-line bg-surface p-6"><h2 id="recommendations-title" className="font-display text-2xl text-forest">Plants Picked for You</h2><p role="status" className="mt-2 text-sm text-muted">Finding plants that match your preferences…</p></section>;
  if (errorKey === requestKey) return <section aria-labelledby="recommendations-title" className="mb-10 rounded-lg border border-line bg-surface p-6"><h2 id="recommendations-title" className="font-display text-2xl text-forest">Plants Picked for You</h2><p role="alert" className="mt-2 text-sm text-muted">We couldn&apos;t load personalised picks right now.</p><Button variant="outline" className="mt-4" onClick={() => setAttempt((value) => value + 1)}>Try again</Button></section>;

  const items = hasPreferences ? recommendations.slice(0, 4) : [];
  if (hasPreferences && items.length === 0) return <section aria-labelledby="recommendations-title" className="mb-10 rounded-lg border border-line bg-tint/60 p-6"><h2 id="recommendations-title" className="font-display text-2xl text-forest">Plants Picked for You</h2><p className="mt-2 text-sm text-muted">We don&apos;t have an in-stock plant with enough verified information to match those preferences yet. You can still browse the full catalogue below.</p><Link href="/settings" className="mt-3 inline-block text-sm font-semibold text-forest underline underline-offset-4">Update preferences</Link></section>;
  if (!hasPreferences) return <section aria-labelledby="recommendations-title" className="mb-10"><div className="mb-4 flex flex-wrap items-baseline justify-between gap-3"><div><h2 id="recommendations-title" className="font-display text-2xl text-forest">Featured plants</h2><p className="mt-1 text-sm text-muted">Choose a few preferences in Settings to make these picks more personal.</p></div><Link href="/settings" className="text-sm font-semibold text-forest underline underline-offset-4">Set preferences</Link></div>{featured.length === 0 ? <p className="rounded-lg border border-line bg-tint/60 p-5 text-sm text-muted">There are no featured in-stock plants right now. Browse the catalogue below.</p> : <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{featured.map((product) => <ShopProductCard key={product._id} product={product} onView={setViewed} recommendation="Featured in the catalogue." />)}</ul>}<ProductDetails product={viewed} onClose={() => setViewed(null)} /></section>;

  return <section aria-labelledby="recommendations-title" className="mb-10"><div className="mb-4 flex flex-wrap items-baseline justify-between gap-3"><div><h2 id="recommendations-title" className="font-display text-2xl text-forest">Plants Picked for You</h2><p className="mt-1 text-sm text-muted">Discover plants that match your interests and preferences.</p></div><Link href="/settings" className="text-sm font-semibold text-forest underline underline-offset-4">Change preferences</Link></div><ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{items.map(({ product, reasons }) => <ShopProductCard key={product._id} product={product} onView={setViewed} recommendation={reasons[0] ?? "Recommended for you."} />)}</ul><ProductDetails product={viewed} onClose={() => setViewed(null)} /></section>;
}
