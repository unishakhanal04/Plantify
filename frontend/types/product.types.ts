export type ProductSort = "featured" | "popular" | "newest" | "price-asc" | "price-desc";

export interface Product {
  _id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  featured: boolean;
  light?: string;
  water?: string;
  petSafe?: boolean;
}

export interface ProductList {
  items: Product[];
  meta: { page: number; limit: number; total: number; totalPages: number; hasSales: boolean };
}

export interface ProductQuery {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  light?: string;
  petSafe?: boolean;
  sort: ProductSort;
  limit: number;
}

export interface Category {
  _id: string;
  slug: string;
  name: string;
  description: string;
}
