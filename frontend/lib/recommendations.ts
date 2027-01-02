import { Product } from "../types/product.types";
import { AuthUser } from "../types/auth.types";

export interface ProductRecommendation {
  product: Product;
  reasons: string[];
  score: number;
}

const lightMatches = (productLight: string | undefined, preferred: AuthUser["preferredLight"]) => {
  if (!productLight || !preferred) return false;
  const light = productLight.toLowerCase();
  if (preferred === "full sun") return light.includes("full sun");
  return light.includes(preferred);
};

/** Transparent ranking using only explicit catalogue fields. */
export const rankProductsForUser = (products: Product[], user: AuthUser): ProductRecommendation[] => {
  const interests = new Set(user.plantInterests ?? []);
  return products
    .filter((product) => product.stock > 0)
    .map((product) => {
      const reasons: string[] = [];
      let score = 0;
      if (interests.has(product.category as (typeof user.plantInterests)[number])) {
        score += 3;
        reasons.push(`Matches your ${product.category} plant interest.`);
      }
      if (lightMatches(product.light, user.preferredLight)) {
        score += 2;
        reasons.push(`Matches your preferred ${user.preferredLight}-light conditions.`);
      }
      if (user.petFriendlyOnly && product.petSafe === true) {
        score += 4;
        reasons.push("Pet-friendly information verified.");
      }
      if (product.featured) score += 1;
      return { product, reasons, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.product.featured) - Number(a.product.featured) || a.product.name.localeCompare(b.product.name));
};

export const featuredInStock = (products: Product[]) => products.filter((product) => product.stock > 0 && product.featured).slice(0, 4);
