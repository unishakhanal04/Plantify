import Image from "../common/ProductImage";
import { formatPrice } from "../../lib/format";

interface OrderLinesProps {
  items: { name: string; image: string; price: number; quantity: number }[];
}

export default function OrderLines({ items }: OrderLinesProps) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-4">
          <Image src={item.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-sm object-cover" />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-forest">{item.name}</p>
            <p className="text-sm text-muted">
              {item.quantity} × {formatPrice(item.price)}
            </p>
          </div>
          <p className="font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}
