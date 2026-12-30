import { needsWater } from "../../lib/care";
import { formatDate } from "../../lib/format";
import { Order, Plant } from "../../types/dashboard.types";
import Icon, { IconName } from "../common/Icon";
import { orderStatusLabel } from "./RecentOrders";

export default function StatCards({ plants, activeOrder }: { plants: Plant[]; activeOrder?: Order }) {
  const thirsty = plants.filter(needsWater);

  const stats: { label: string; value: React.ReactNode; note: string; icon: IconName }[] = [
    {
      label: "Plants at Home",
      value: plants.length,
      note: plants.length === 0 ? "Add your first plant" : thirsty.length === 0 ? "All thriving" : `${thirsty.length} waiting for care`,
      icon: "pot",
    },
    {
      label: "Watering Due Today",
      value: thirsty.length,
      note: thirsty.length === 0 ? "Nothing to water" : thirsty.length === 1 ? `${thirsty[0].name} · ${thirsty[0].waterMl}ml` : `${thirsty[0].name} and ${thirsty.length - 1} more`,
      icon: "drop",
    },
    {
      label: "Active Delivery",
      value: activeOrder ? orderStatusLabel[activeOrder.status] : "None",
      note: !activeOrder ? "No orders on the way" : activeOrder.estimatedDelivery ? `Arriving ${formatDate(activeOrder.estimatedDelivery, false)} · ${activeOrder.number}` : activeOrder.number,
      icon: "truck",
    },
  ];

  return (
    <dl className="grid gap-6 md:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="flex min-h-32 items-center justify-between gap-4 rounded-lg bg-surface px-6 py-5">
          <div className="min-w-0">
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="mt-1 font-display text-[28px] leading-9 text-forest">{stat.value}</dd>
            <dd className="mt-0.5 truncate text-xs text-muted">{stat.note}</dd>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-tint text-forest">
            <Icon name={stat.icon} />
          </span>
        </div>
      ))}
    </dl>
  );
}
