"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { productService } from "../../services/product.service";
import { Category, ProductSort } from "../../types/product.types";
import Button from "../common/Button";
import Footer from "../home/Footer";
import Header from "../home/Header";
import ShopResults from "./ShopResults";
import PersonalisedRecommendations from "./PersonalisedRecommendations";

type CategoryTab = Pick<Category, "slug" | "name" | "description">;

// Shown straight away, then replaced by the categories in the database.
const defaultCategories: CategoryTab[] = [
  { slug: "indoor", name: "Indoor Plants", description: "" },
  { slug: "succulents", name: "Succulents", description: "" },
  { slug: "flowering", name: "Flowering Plants", description: "" },
  { slug: "outdoor", name: "Outdoor Plants", description: "" },
  { slug: "planters", name: "Pots and Planters", description: "" },
];

const priceRanges: { value: string; label: string; min?: number; max?: number }[] = [
  { value: "under-500", label: "Under NPR 500", max: 499 },
  { value: "500-999", label: "NPR 500 to 999", min: 500, max: 999 },
  { value: "1000-1499", label: "NPR 1,000 to 1,499", min: 1000, max: 1499 },
  { value: "from-1500", label: "NPR 1,500 and above", min: 1500 },
];

const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const labelClass = "mb-1.5 block text-sm font-semibold text-forest";

/** The filters live in the address, so they survive a refresh, the Back button and sharing. */
export default function Shop() {
  const router = useRouter();
  const params = useSearchParams();
  const [categories, setCategories] = useState(defaultCategories);
  // Null until the first products arrive.
  const [hasSales, setHasSales] = useState<boolean | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    productService
      .getCategories(controller.signal)
      .then((items) => {
        if (items.length > 0) setCategories(items);
      })
      .catch(() => {
        // The default list stays, and the product request reports the outage.
      });
    return () => controller.abort();
  }, []);

  const search = params.get("search")?.trim().slice(0, 80) ?? "";
  const category = categories.find((item) => item.slug === params.get("category"));
  const price = priceRanges.find((range) => range.value === params.get("price"));
  const light = params.get("light") ?? "";
  const petSafe = params.get("petSafe") === "true";
  const sort = sortOptions.find((option) => option.value === params.get("sort"))?.value ?? "featured";
  // Without real sales there is nothing to rank by, so "Most popular" is not offered.
  const showPopular = hasSales ?? sort === "popular";
  const visibleSorts = sortOptions.filter((option) => option.value !== "popular" || showPopular);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const text = next.toString();
    router.push(text ? `/shop?${text}` : "/shop", { scroll: false });
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    update({ search: String(new FormData(event.currentTarget).get("search") ?? "").trim() });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#shop-content" className="fixed left-4 top-4 z-50 -translate-y-24 bg-solid px-4 py-2 text-white focus:translate-y-0">
        Skip to content
      </a>
      <Header page="shop" onSearch={(term) => update({ search: term, category: "", price: "" })} />
      <main id="shop-content" className="shell flex-1 py-12">
        <h1 className="headline">{category?.name ?? "Shop all plants"}</h1>
        <p className="mt-2 max-w-md text-muted">
          {category ? category.description : "Thoughtfully grown plants and breathable pots for every corner of your home."}
        </p>

        <PersonalisedRecommendations />

        <div role="group" aria-label="Plant categories" className="mt-8 flex flex-wrap gap-2">
          {[{ slug: "", name: "All" }, ...categories].map((item) => (
            <button
              key={item.slug}
              type="button"
              aria-pressed={(category?.slug ?? "") === item.slug}
              onClick={() => update({ category: item.slug })}
              className="h-10 rounded-sm border border-line bg-surface px-4 text-sm font-medium text-muted transition-colors hover:border-forest hover:text-forest aria-pressed:border-solid aria-pressed:bg-solid aria-pressed:text-white"
            >
              {item.name}
            </button>
          ))}
        </div>

      <div className="mb-8 mt-6 grid gap-4 border-b border-line pb-8 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_180px_180px]">
          <form role="search" onSubmit={handleSearch} className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="shop-search" className={labelClass}>
              Search plants
            </label>
            <div className="flex gap-2">
              <input key={search} id="shop-search" name="search" type="search" defaultValue={search} maxLength={80} autoComplete="off" placeholder="Search by name" className="field min-w-0 flex-1" />
              <Button type="submit">Search</Button>
            </div>
          </form>
          <div>
            <label htmlFor="shop-price" className={labelClass}>
              Price
            </label>
            <select id="shop-price" value={price?.value ?? ""} onChange={(event) => update({ price: event.target.value })} className="field">
              <option value="">Any price</option>
              {priceRanges.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="shop-light" className={labelClass}>Light</label>
            <select id="shop-light" value={light} onChange={(event) => update({ light: event.target.value })} className="field">
              <option value="">Any light</option>
              <option value="bright">Bright light</option>
              <option value="indirect">Indirect light</option>
              <option value="low">Low light</option>
              <option value="full sun">Full sun</option>
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-muted">
            <input type="checkbox" checked={petSafe} onChange={(event) => update({ petSafe: event.target.checked ? "true" : "" })} className="size-4 accent-solid" />
            Pet-friendly plants
          </label>
          <div>
            <label htmlFor="shop-sort" className={labelClass}>
              Sort by
            </label>
            <select id="shop-sort" value={sort === "popular" && !showPopular ? "featured" : sort} onChange={(event) => update({ sort: event.target.value === "featured" ? "" : event.target.value })} className="field">
              {visibleSorts.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ShopResults
          key={JSON.stringify([category?.slug, search, price?.value, sort, light, petSafe])}
          query={{ category: category?.slug, search, sort, minPrice: price?.min, maxPrice: price?.max, light: light || undefined, petSafe: petSafe ? true : undefined }}
          filtered={Boolean(category || search || price || light || petSafe)}
          onClear={() => update({ category: "", search: "", price: "", light: "", petSafe: "" })}
          onSalesKnown={setHasSales}
        />
      </main>
      <Footer />
    </div>
  );
}
