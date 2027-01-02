import { OrderStatus } from "../../types/dashboard.types";
import Icon from "../common/Icon";

const steps = [
  { key: "placed", label: "Order placed" },
  { key: "preparing", label: "Preparing your plants" },
  { key: "delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
] as const;

const progress: Record<Exclude<OrderStatus, "cancelled">, number> = {
  processing: 1,
  "in-transit": 3,
  delivered: 4,
};

export default function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return <div className="rounded-md border border-danger/30 bg-terracotta/15 px-4 py-3 text-sm font-semibold text-danger">This order was cancelled.</div>;
  }

  const reached = progress[status];
  return (
    <section aria-labelledby="tracking-title" className="rounded-sm bg-surface p-6">
      <h2 id="tracking-title" className="mb-5 font-display text-2xl text-forest">Order tracking</h2>
      <ol className="grid gap-4 sm:grid-cols-4 sm:gap-0">
        {steps.map((step, index) => {
          const complete = index + 1 <= reached;
          const current = index + 1 === reached;
          return (
            <li key={step.key} className="relative flex items-center gap-3 sm:block sm:text-center">
              {index > 0 && <span aria-hidden="true" className={`absolute hidden h-px sm:left-0 sm:right-1/2 sm:top-4 sm:block ${index < reached ? "bg-solid" : "bg-line"}`} />}
              <span className={`relative z-[1] grid size-8 shrink-0 place-items-center rounded-full border ${complete ? "border-solid bg-solid text-white" : "border-line bg-page text-muted"}`}>
                {complete ? <Icon name="check" className="size-4" /> : <span className="text-xs font-semibold">{index + 1}</span>}
              </span>
              <span className={`text-sm sm:mt-2 sm:block ${current ? "font-semibold text-forest" : complete ? "text-ink" : "text-muted"}`}>{step.label}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-xs text-muted">Current status: <span className="font-semibold text-forest">{status === "processing" ? "Processing" : status === "in-transit" ? "In transit" : "Delivered"}</span></p>
    </section>
  );
}
