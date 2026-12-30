"use client";

import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";
import { Product } from "../../types/product.types";
import Button from "../common/Button";

interface AddToBagButtonProps {
  product: Product;
  variant?: "solid" | "outline";
  className?: string;
}

export default function AddToBagButton({ product, variant = "outline", className }: AddToBagButtonProps) {
  const { addItem } = useCart();
  const toast = useToast();
  const soldOut = product.stock === 0;

  const handleClick = () => {
    if (addItem(product)) toast.success(`${product.name} added to your cart.`);
    else toast.info(`All ${product.stock} in stock are already in your cart.`);
  };

  return (
    <Button
      variant={variant}
      className={className}
      disabled={soldOut}
      onClick={handleClick}
      aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
    >
      {soldOut ? "Sold out" : "Add to Cart"}
    </Button>
  );
}
