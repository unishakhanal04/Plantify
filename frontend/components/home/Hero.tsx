import Image from "next/image";
import Link from "next/link";
import { buttonClass } from "../common/Button";

/** A single line-drawn leaf stem, used as quiet decoration. */
function Sprig({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 200" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M58 198C64 150 62 90 60 14" />
      <path d="M60 14C50 24 50 38 60 48C70 38 70 24 60 14Z" />
      <path d="M61 82C40 80 26 68 20 46C44 48 58 60 61 82Z" />
      <path d="M61 82C54 68 40 56 20 46" />
      <path d="M62 104C82 100 96 88 101 66C78 69 65 82 62 104Z" />
      <path d="M62 104C68 90 82 77 101 66" />
      <path d="M62 138C40 137 24 125 16 103C42 104 57 116 62 138Z" />
      <path d="M62 138C54 123 38 112 16 103" />
      <path d="M61 162C82 158 98 146 104 123C80 126 65 140 61 162Z" />
      <path d="M61 162C68 148 83 135 104 123" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-tint">
      <Image src="/images/hero-backdrop.jpg" alt="" fill sizes="100vw" className="pointer-events-none scale-105 object-cover opacity-20 blur-sm" />
      <div className="shell relative grid items-center gap-10 py-10 md:grid-cols-2 md:gap-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-16 2xl:gap-24">
        <div className="relative flex flex-col items-start">
          <h1 id="hero-title" className="display max-w-[11em] max-md:text-[38px] max-md:leading-[44px] md:max-lg:text-[40px] md:max-lg:leading-[46px] xl:text-[64px] xl:leading-[70px] 2xl:text-[76px] 2xl:leading-[82px]">
            Your calmest way to bring nature home.
          </h1>
          <p className="mt-5 max-w-[46ch] text-pretty text-base leading-[27px] lg:mt-6 xl:text-[17px] xl:leading-[29px]">
            Discover thoughtfully selected indoor plants and beautiful planters to make every corner of your home feel more alive.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 lg:mt-9">
            <Link href="/shop" className={buttonClass("solid", "whitespace-nowrap px-7 max-lg:px-5 max-md:flex-1")}>
              Shop Plants
            </Link>
            <Link href="#collections" className={buttonClass("outline", "whitespace-nowrap px-7 max-lg:px-5 max-md:flex-1")}>
              Explore Collections
            </Link>
          </div>
        </div>
        <div className="relative">
          <Sprig className="pointer-events-none absolute -left-14 bottom-0 h-44 w-auto -rotate-12 text-sage opacity-50 max-lg:hidden 2xl:-left-20 2xl:h-60" />
          <div className="group relative aspect-square overflow-hidden rounded-xl shadow-[0_24px_48px_-28px_rgb(48_43_61_/_0.45)] md:max-lg:aspect-[4/5] lg:max-h-[max(440px,calc(100dvh-16rem))] lg:w-full">
            <Image
              src="/images/hero-monstera.jpg"
              alt="Monstera in a white ceramic pot"
              fill
              preload
              sizes="(min-width: 1536px) 790px, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
