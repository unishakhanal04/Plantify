export interface CartLine {
  productId: string;
  quantity: number;
}

export type CartProblem = "unavailable" | "out-of-stock" | "not-enough-stock";
