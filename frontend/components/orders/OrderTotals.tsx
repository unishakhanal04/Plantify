import { formatPrice } from "../../lib/format";

export default function OrderTotals({ subtotal, delivery }: { subtotal: number; delivery: number }) {
  return (
    <dl className="space-y-3">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Subtotal</dt>
        <dd className="font-semibold tabular-nums">{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Delivery charge</dt>
        <dd className="font-semibold tabular-nums">{delivery === 0 ? "Free" : formatPrice(delivery)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg text-forest">
        <dt className="font-semibold">Total</dt>
        <dd aria-live="polite" className="font-semibold tabular-nums">
          {formatPrice(subtotal + delivery)}
        </dd>
      </div>
    </dl>
  );
}
