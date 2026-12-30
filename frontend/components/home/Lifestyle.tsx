import Image from "next/image";
import { buttonClass } from "../common/Button";
import CareGuide from "./CareGuide";

function PhotoPair({ images, className }: { images: { src: string; alt: string; offset: string }[]; className: string }) {
  return (
    <div className={`grid grid-cols-2 items-center gap-4 ${className}`}>
      {images.map((image) => (
        <div key={image.src} className={image.offset}>
          <div className="relative h-64 overflow-hidden rounded-sm sm:h-72 2xl:aspect-[8/7] 2xl:h-auto">
            <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1536px) 450px, (min-width: 1024px) 310px, 50vw" className="object-cover" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Lifestyle() {
  return (
    <>
      <section id="about" aria-labelledby="about-title" className="shell grid items-center gap-8 py-12 md:py-16 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-4 lg:col-span-5">
          <h2 id="about-title" className="headline">
            Make your office or home healthier and more alive.
          </h2>
          <p className="max-w-prose text-pretty">
            Plants bring quiet life to any room. From bright living-room corners to shaded study desks, we pair hardy foliage with breathable clay and ceramic vessels.
          </p>
          <a href="#collections" className={buttonClass("outline", "mt-1 px-6")}>
            Shop by rooms
          </a>
        </div>
        <PhotoPair
          className="lg:col-span-7"
          images={[
            { src: "/images/reading-corner.jpg", alt: "Sunlit room with a white armchair among plants", offset: "pt-8" },
            { src: "/images/monstera-corner.jpg", alt: "Layered indoor foliage in woven and clay pots", offset: "pb-8" },
          ]}
        />
      </section>

      <section id="plant-care" aria-labelledby="plant-care-title" className="shell grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-12">
        <PhotoPair
          className="max-lg:order-last"
          images={[
            { src: "/images/watering.jpg", alt: "Hand watering a leafy houseplant with a white can", offset: "pb-8" },
            { src: "/images/potting-hands.jpg", alt: "Woman potting a young houseplant", offset: "pt-8" },
          ]}
        />
        <div className="flex flex-col items-start gap-4 lg:pl-8">
          <h2 id="plant-care-title" className="headline">
            Indoor plants can purify the air of your home.
          </h2>
          <p className="max-w-prose text-pretty">
            Healthy foliage naturally balances indoor humidity and softens dry rooms. Every Plantify order arrives with clear watering and light guidance tailored for beginners.
          </p>
          <CareGuide />
        </div>
      </section>
    </>
  );
}
