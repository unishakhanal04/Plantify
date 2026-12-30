import Icon from "../common/Icon";

interface QuantityControlProps {
  name: string;
  quantity: number;
  stock: number;
  disabled?: boolean;
  /** Without this, "-" at 1 asks for 0, which removes the product. */
  min?: number;
  onChange: (quantity: number) => void;
}

const button = "grid size-10 place-items-center text-forest hover:bg-tint disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent";

export default function QuantityControl({ name, quantity, stock, disabled = false, min = 0, onChange }: QuantityControlProps) {
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center overflow-hidden rounded-sm border border-line">
      <button type="button" aria-label={`Remove one ${name}`} disabled={disabled || quantity <= min} onClick={() => onChange(quantity - 1)} className={button}>
        <Icon name="minus" className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm font-semibold tabular-nums">
        {quantity}
      </span>
      <button type="button" aria-label={`Add one ${name}`} disabled={disabled || quantity >= stock} onClick={() => onChange(quantity + 1)} className={button}>
        <Icon name="plus" className="size-4" />
      </button>
    </div>
  );
}
