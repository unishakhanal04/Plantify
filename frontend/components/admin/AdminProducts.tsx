"use client";

import Image from "../common/ProductImage";
import { FormEvent, useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { formatPrice } from "../../lib/format";
import { adminService } from "../../services/admin.service";
import { productService } from "../../services/product.service";
import { Category, Product, ProductList } from "../../types/product.types";
import Button from "../common/Button";
import Dialog from "../common/Dialog";
import AdminShell from "./AdminShell";
import LoadState from "./LoadState";
import ProductForm from "./ProductForm";

const PAGE_SIZE = 24;

function Products({ token, initialSearch }: { token: string; initialSearch: string }) {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState<ProductList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([productService.getProducts({ search, sort: "newest", limit }, controller.signal), productService.getCategories(controller.signal)])
      .then(([products, nextCategories]) => {
        setList(products);
        setCategories(nextCategories);
      })
      .catch((reason: Error) => {
        if (!controller.signal.aborted) setError(reason.message);
      });
    return () => controller.abort();
  }, [search, limit, attempt]);

  const reload = () => {
    setError(null);
    setAttempt((current) => current + 1);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(String(new FormData(event.currentTarget).get("search") ?? "").trim());
    setLimit(PAGE_SIZE);
    reload();
  };

  const handleSaved = (product: Product) => {
    toast.success(`${product.name} is saved.`);
    setEditing(null);
    reload();
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`Delete ${product.name} from the shop? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await adminService.deleteProduct(token, product._id);
      toast.info(`${product.name} was deleted.`);
      reload();
    } catch (reason) {
      toast.error((reason as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const categoryName = (slug: string) => categories.find((category) => category.slug === slug)?.name ?? slug;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <form role="search" onSubmit={handleSearch} className="flex w-full gap-2 sm:w-auto">
          <input name="search" type="search" aria-label="Search products" defaultValue={initialSearch} maxLength={80} autoComplete="off" placeholder="Search by name" className="field min-w-0 flex-1 sm:w-72" />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
        <Button disabled={categories.length === 0} onClick={() => setEditing("new")}>
          Add Product
        </Button>
      </div>

      {(!list || error) && <LoadState error={error} onRetry={reload} />}
      {list && !error && (
        <>
          <p role="status" className="mb-4 text-muted">
            {list.meta.total} {list.meta.total === 1 ? "product" : "products"}
          </p>
          <ul className="divide-y divide-line rounded-sm bg-surface">
            {list.items.map((product) => (
              <li key={product._id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4 sm:px-6">
                <Image src={product.image} alt={product.name} width={56} height={56} className="size-14 shrink-0 rounded-sm object-cover" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-forest">{product.name}</h2>
                  <p className="text-sm text-muted">{categoryName(product.category)}</p>
                </div>
                <p className="w-24 text-right font-semibold tabular-nums">{formatPrice(product.price)}</p>
                <p className={`w-20 text-right text-sm ${product.stock <= 5 ? "text-danger" : "text-muted"}`}>{product.stock === 0 ? "Sold out" : `${product.stock} left`}</p>
                <div className="flex gap-4 text-sm font-semibold max-sm:w-full">
                  <button type="button" aria-label={`Edit ${product.name}`} disabled={busy} onClick={() => setEditing(product)} className="py-2 text-forest underline underline-offset-4">
                    Edit
                  </button>
                  <button type="button" aria-label={`Delete ${product.name}`} disabled={busy} onClick={() => remove(product)} className="py-2 text-danger underline underline-offset-4">
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {list.items.length < list.meta.total && (
            <div className="mt-8 text-center">
              <Button variant="outline" onClick={() => setLimit(limit + PAGE_SIZE)}>
                Show more
              </Button>
            </div>
          )}
        </>
      )}

      <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add a product" : "Edit product"} variant="modal">
        <ProductForm token={token} product={editing === "new" || editing === null ? undefined : editing} categories={categories} onSaved={handleSaved} />
      </Dialog>
    </>
  );
}

export default function AdminProducts({ search }: { search?: string }) {
  return (
    <AdminShell>
      {(token) => (
        <>
          <h1 className="headline mb-8">Products</h1>
          <Products key={search} token={token} initialSearch={search ?? ""} />
        </>
      )}
    </AdminShell>
  );
}
