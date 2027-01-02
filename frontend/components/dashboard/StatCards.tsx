import { needsWater } from "../../lib/care";
import { formatDate } from "../../lib/format";
import { Order, Plant } from "../../types/dashboard.types";
import Image from "next/image";
import { orderStatusLabel } from "./RecentOrders";

export default function StatCards({ plants, activeOrder }: { plants: Plant[]; activeOrder?: Order }) {
  const thirsty = plants.filter(needsWater);

  const stats: { label: string; value: React.ReactNode; note: string; image: string; alt: string }[] = [
    {
      label: "Plants at Home",
      value: plants.length,
      note: plants.length === 0 ? "Add your first plant" : thirsty.length === 0 ? "All thriving" : `${thirsty.length} waiting for care`,
      image: "/images/snake-plant.jpg",
      alt: "Snake plant",
    },
    {
      label: "Watering Due Today",
      value: thirsty.length,
      note: thirsty.length === 0 ? "Nothing to water" : thirsty.length === 1 ? `${thirsty[0].name} · ${thirsty[0].waterMl}ml` : `${thirsty[0].name} and ${thirsty.length - 1} more`,
      image: "/images/watering.jpg",
      alt: "Plant watering",
    },
    {
      label: "Active Delivery",
      value: activeOrder ? orderStatusLabel[activeOrder.status] : "None",
      note: !activeOrder ? "No orders on the way" : activeOrder.estimatedDelivery ? `Arriving ${formatDate(activeOrder.estimatedDelivery, false)} · ${activeOrder.number}` : activeOrder.number,
      image: "/images/terracotta-pot.jpg",
      alt: "Terracotta plant pot",
    },
  ];

  return (
    <dl className="grid gap-6 md:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="flex min-h-32 items-center justify-between gap-4 rounded-lg border border-line bg-surface px-6 py-5 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)] transition-shadow hover:shadow-[0_12px_28px_-20px_rgb(48_43_61_/_0.55)]">
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{stat.label}</dt>
            <dd className="mt-1 font-display text-3xl leading-9 text-forest">{stat.value}</dd>
            <dd className="mt-1 truncate text-xs text-muted">{stat.note}</dd>
          </div>
          <Image src={stat.image} alt={stat.alt} width={56} height={56} className="size-14 shrink-0 rounded-lg object-cover" />
        </div>
      ))}
    </dl>
  );
}
