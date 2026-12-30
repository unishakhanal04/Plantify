"use client";

import { useEffect, useState } from "react";
import { productService } from "../../services/product.service";
import { Product, ProductList } from "../../types/product.types";
import Button from "../common/Button";
import ProductCard from "./ProductCard";
import ProductDetails from "./ProductDetails";

const PAGE_SIZE = 4;

const tabs = [
  { slug: "indoor", name: "Indoor" },
  { slug: "succulents", name: "Succulents" },
  { slug: "flowering", name: "Flowering" },
  { slug: "planters", name: "Planters" },
];

interface Result {
  key: string;
  data?: ProductList;
  error?: string;
}

export default function Collections({ search, onClearSearch }: { search: string; onClearSearch: () => void }) {
  const [tab, setTab] = useState(tabs[0].slug);
  const [pages, setPages] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [viewed, setViewed] = useState<Product | null>(null);
  const [lastSearch, setLastSearch] = useState(search);

  if (search !== lastSearch) {
    setLastSearch(search);
    setPages(1);
  }

  // A search looks through the whole shop, not just the open tab.
  const category = search ? "" : tab;

  const listKey = JSON.stringify([category, search]);
  const requestKey = `${listKey}:${pages}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    productService
      .getProducts({ category, search, sort: "featured", limit: pages * PAGE_SIZE }, controller.signal)
      .then((data) => setResult({ key: requestKey, data }))
      .catch((error: Error) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, error: error.message });
      });
    return () => controller.abort();
  }, [category, search, pages, requestKey]);

  const loading = result?.key !== requestKey;
  // Keep the current plants on screen while "View more" loads.
  const visible = result?.data && (!loading || result.key.startsWith(`${listKey}:`)) ? result.data : null;
  const error = loading ? undefined : result?.error;

  const selectTab = (slug: string) => {
    setTab(slug);
    setPages(1);
    onClearSearch();
  };

  return (
    <section id="collections" aria-labelledby="collections-title" className="shell py-12">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 id="collections-title" className="headline">
          Our collections
        </h2>
        <div role="group" aria-label="Plant categories" className="flex flex-wrap items-center gap-6">
          {tabs.map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={category === item.slug}
              onClick={() => selectTab(item.slug)}
              className="text-sm font-medium tracking-[0.1px] text-muted underline-offset-8 transition-colors hover:text-forest aria-pressed:text-forest aria-pressed:underline"
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {loading ? "Loading plants" : visible && `${visible.meta.total} plants found`}
      </p>

      {search && (
        <p className="mb-6 text-muted">
          Results for “{search}”{" "}
          <button type="button" onClick={onClearSearch} className="ml-2 font-semibold text-forest underline underline-offset-4">
            Clear search
          </button>
        </p>
      )}

      {error && (
        <div role="alert" className="rounded-sm border border-line bg-surface p-8">
          <p className="mb-5">We could not load our plants. {error}</p>
          <Button onClick={() => setAttempt(attempt + 1)}>Try again</Button>
        </div>
      )}

      {visible?.items.length === 0 && (
        <p className="rounded-sm border border-line bg-surface p-8">No plants match this. Try another word or choose a collection above.</p>
      )}

      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {visible?.items.map((product) => <ProductCard key={product._id} product={product} onView={setViewed} />)}
        {loading &&
          !visible &&
          Array.from({ length: PAGE_SIZE }, (_, index) => (
            <div key={index} aria-hidden="true" className="flex animate-pulse flex-col items-center gap-2">
              <div className="h-56 w-full rounded-sm bg-tint sm:h-64 2xl:aspect-square 2xl:h-auto" />
              <div className="mt-1 h-5 w-20 rounded-sm bg-tint" />
              <div className="h-6 w-32 rounded-sm bg-tint" />
            </div>
          ))}
      </div>

      {visible && visible.items.length < visible.meta.total && (
        <div className="mt-8 text-center">
          <Button variant="outline" disabled={loading} onClick={() => setPages(pages + 1)}>
            {loading ? "Loading…" : "View more"}
          </Button>
        </div>
      )}

      <ProductDetails product={viewed} onClose={() => setViewed(null)} />
    </section>
  );
}
