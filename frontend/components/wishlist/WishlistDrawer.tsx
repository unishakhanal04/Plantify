"use client";

import Image from "../common/ProductImage";
import { useWishlist } from "../../contexts/WishlistContext";
import { formatPrice } from "../../lib/format";
import AddToBagButton from "../cart/AddToBagButton";
import Button from "../common/Button";
import Dialog from "../common/Dialog";

export default function WishlistDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, toggle } = useWishlist();

  return (
    <Dialog open={open} onClose={onClose} title="Wishlist">
      {items.length === 0 ? (
        <div className="p-6">
          <p className="mb-6 text-muted">No products saved yet. Browse the shop and choose “Save for later” to keep plants you may want to purchase here.</p>
          <Button onClick={onClose}>Keep browsing</Button>
        </div>
      ) : (
        <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
          {items.map((product) => (
            <li key={product._id} className="flex gap-4 py-5">
              <Image src={product.image} alt="" width={80} height={98} className="h-24 w-20 object-cover" />
              <div className="flex-1">
                <p className="font-medium">{product.name}</p>
                <p className="font-semibold text-forest">{formatPrice(product.price)}</p>
                <div className="mt-2 flex items-center justify-between">
                  <AddToBagButton product={product} />
                  <button type="button" aria-label={`Remove ${product.name} from saved plants`} onClick={() => toggle(product)} className="py-2 text-sm text-muted underline underline-offset-4 hover:text-forest">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
