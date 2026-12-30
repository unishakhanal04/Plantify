import Image from "next/image";
import Link from "next/link";
import { buttonClass } from "../common/Button";

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-tint">
      <Image src="/images/hero-backdrop.jpg" alt="" fill sizes="100vw" className="pointer-events-none scale-105 object-cover opacity-20 blur-sm" />
      <div className="shell relative grid items-center gap-8 py-12 md:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-4 lg:col-span-5">
          <h1 id="hero-title" className="display">
            Your calmest way to bring nature home.
          </h1>
          <p className="max-w-md text-pretty text-base leading-[26px]">
            Thoughtfully grown indoor plants and breathable pots for sunlit rooms, quiet desks, and everyday living.
          </p>
          <Link href="/shop" className={buttonClass("solid", "mt-2 px-8")}>
            Shop now
          </Link>
        </div>
        <div className="relative h-[300px] overflow-hidden rounded-sm sm:h-[400px] lg:col-span-7 lg:h-[480px] 2xl:h-[600px]">
          <Image src="/images/hero-monstera.jpg" alt="Monstera in a white ceramic pot" fill preload sizes="(min-width: 1536px) 915px, (min-width: 1024px) 634px, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
