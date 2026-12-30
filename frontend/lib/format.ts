export const formatPrice = (price: number) => `NPR ${price.toLocaleString("en-IN")}`;

export const formatDate = (iso: string, withYear = true) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(withYear && { year: "numeric" }) });
