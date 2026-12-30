"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useToast } from "../../contexts/ToastContext";
import { rememberDestination } from "../../lib/after-login";
import { Product } from "../../types/product.types";
import Button, { buttonClass } from "../common/Button";
import Dialog from "../common/Dialog";

interface AddToBagButtonProps {
  product: Product;
  variant?: "solid" | "outline";
  className?: string;
}

/** Only signed-in customers can fill a cart. Visitors are asked to sign in, then come back to the same page. */
export default function AddToBagButton({ product, variant = "outline", className }: AddToBagButtonProps) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();
  const [askSignIn, setAskSignIn] = useState(false);
  const soldOut = product.stock === 0;

  const handleClick = () => {
    if (!user) return setAskSignIn(true);
    if (addItem(product)) toast.success(`${product.name} added to your cart.`);
    else toast.info(`All ${product.stock} in stock are already in your cart.`);
  };

  const rememberPage = () => rememberDestination(window.location.pathname + window.location.search);

  return (
    <>
      <Button
        variant={variant}
        className={className}
        disabled={soldOut}
        onClick={handleClick}
        aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
      >
        {soldOut ? "Sold out" : "Add to Cart"}
      </Button>
      <Dialog open={askSignIn} onClose={() => setAskSignIn(false)} title="Please sign in" variant="message">
        <div className="p-6">
          <p className="mb-6">You need to sign in to add {product.name} to your cart. New to Plantify? Create an account first.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/login" onClick={rememberPage} className={buttonClass()}>
              Sign In
            </Link>
            <Link href="/register" onClick={rememberPage} className={buttonClass("outline")}>
              Create Account
            </Link>
          </div>
        </div>
      </Dialog>
    </>
  );
}
