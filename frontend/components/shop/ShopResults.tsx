"use client";

import { useEffect, useState } from "react";
import { productService } from "../../services/product.service";
import { Product, ProductList, ProductQuery } from "../../types/product.types";
import Button from "../common/Button";
import ProductDetails from "../home/ProductDetails";
import ShopProductCard from "./ShopProductCard";

const PAGE_SIZE = 12;

interface ShopResultsProps {
  query: Omit<ProductQuery, "limit">;
  filtered: boolean;
  onClear: () => void;
  /** Reports whether anything has been sold yet. Must stay the same function between renders. */
  onSalesKnown: (hasSales: boolean) => void;
}

/** Give this a new `key` when the filters change, so it starts again from the first page. */
export default function ShopResults({ query, filtered, onClear, onSalesKnown }: ShopResultsProps) {
  const { category, search, sort, minPrice, maxPrice, light, petSafe } = query;
  const [pages, setPages] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState<ProductList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewed, setViewed] = useState<Product | null>(null);

  const limit = pages * PAGE_SIZE;

  useEffect(() => {
    const controller = new AbortController();
    productService
      .getProducts({ category, search, sort, minPrice, maxPrice, light, petSafe, limit }, controller.signal)
      .then((result) => {
        setList(result);
        onSalesKnown(result.meta.hasSales);
      })
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [category, search, sort, minPrice, maxPrice, light, petSafe, limit, attempt, onSalesKnown]);

  if (error) {
    return (
      <div role="alert" className="rounded-sm border border-line bg-surface p-8">
        <p className="mb-5">We could not load our plants. {error}</p>
        <Button
          onClick={() => {
            setError(null);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (!list) {
    return (
      <div role="status">
        <span className="sr-only">Loading plants</span>
        <div aria-hidden="true" className="mb-5 h-6 w-24 animate-pulse rounded-sm bg-tint" />
        <div aria-hidden="true" className="grid animate-pulse gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-sm bg-surface">
              <div className="h-64 bg-tint sm:h-56 2xl:aspect-[7/6] 2xl:h-auto" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-2/3 rounded-sm bg-tint" />
                <div className="h-4 w-1/3 rounded-sm bg-tint" />
                <div className="h-10 rounded-sm bg-tint" />
                <div className="h-11 rounded-sm bg-tint" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const { items, meta } = list;
  const loadingMore = items.length < Math.min(limit, meta.total);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-x-4 text-muted">
        <p role="status">
          {meta.total} {meta.total === 1 ? "product" : "products"}
          {search && ` for “${search}”`}
        </p>
        {filtered && (
          <button type="button" onClick={onClear} className="font-semibold text-forest underline underline-offset-4">
            Clear all filters
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-sm border border-line bg-surface p-8">
          <h2 className="font-display text-2xl text-forest">No plants found</h2>
          <p className="mt-2 text-muted">
            {filtered ? "Try another word, a different price or another category." : "Our shelves are empty right now. Please check back soon."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((product) => (
            <ShopProductCard key={product._id} product={product} onView={setViewed} />
          ))}
        </ul>
      )}

      {items.length < meta.total && (
        <div className="mt-10 text-center">
          <Button variant="outline" disabled={loadingMore} onClick={() => setPages(pages + 1)}>
            {loadingMore ? "Loading…" : "Show more"}
          </Button>
        </div>
      )}

      <ProductDetails product={viewed} onClose={() => setViewed(null)} />
    </>
  );
}
