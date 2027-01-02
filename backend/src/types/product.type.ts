export const PRODUCT_SORTS = ["featured", "popular", "newest", "price-asc", "price-desc"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export interface IProduct {
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  featured: boolean;
  /** Units in real orders that were not cancelled, used to sort by popularity. */
  sold: number;
  light?: string;
  water?: string;
  petSafe?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

/** What an admin can set. The slug and sales count are managed by the shop. */
export type ProductInput = Omit<IProduct, "slug" | "sold" | "petSafe" | "createdAt" | "updatedAt">;

export interface ProductListQuery {
  page: number;
  limit: number;
  sort: ProductSort;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  light?: string;
  petSafe?: boolean;
}
