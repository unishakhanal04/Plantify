import Image from "next/image";
import CareGuide from "../home/CareGuide";

const tips = {
  winter: { title: "Winter Light & Watering", body: "Winter days slow indoor growth. Check the top two inches of soil before watering, and keep tropical leaves near bright windows." },
  growing: { title: "Growing Season Care", body: "Longer days mean faster growth. Check the soil more often, and move leaves back from harsh midday sun." },
};

export default function SeasonalTip() {
  const month = new Date().getMonth();
  const tip = month >= 10 || month <= 1 ? tips.winter : tips.growing;

  return (
    <section aria-labelledby="tip-title" className="overflow-hidden rounded-lg border border-line bg-tint shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)]">
      <div className="relative h-48">
        <Image src="/images/watering.jpg" alt="" fill sizes="(min-width: 1024px) 350px, 100vw" className="object-cover" />
      </div>
      <div className="p-6">
        <p className="text-xs font-medium text-muted">Seasonal care tip</p>
        <h2 id="tip-title" className="mb-2 mt-1 font-display text-xl text-forest">
          {tip.title}
        </h2>
        <p className="mb-4 text-sm leading-[22px]">{tip.body}</p>
        <CareGuide label="Read full care guide" />
      </div>
    </section>
  );
}
