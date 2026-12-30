import Image from "next/image";

const images = [
  { src: "/images/gallery-living-room.jpg", alt: "Living room filled with indoor plants" },
  { src: "/images/gallery-succulents.jpg", alt: "Two succulents in stoneware pots" },
  { src: "/images/gallery-anthurium.jpg", alt: "Flowering anthurium houseplant" },
  { src: "/images/snake-plant.jpg", alt: "Snake plant in a green pot" },
  { src: "/images/gallery-bonsai.jpg", alt: "Jade plant leaves in sunlight" },
  { src: "/images/gallery-seedling.jpg", alt: "Young plants in a row of terracotta pots" },
  { src: "/images/gallery-palm.jpg", alt: "Palm fronds" },
  { src: "/images/reading-corner.jpg", alt: "Sunlit room with a white armchair among plants" },
];

export default function Gallery() {
  return (
    <section aria-labelledby="gallery-title" className="shell flex flex-col items-center gap-8 py-12">
      <h2 id="gallery-title" className="headline text-center">
        Follow us for inspiration
      </h2>
      <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        {images.map((image) => (
          <div key={image.src} className="relative h-44 overflow-hidden rounded-sm sm:h-52 2xl:aspect-[4/3] 2xl:h-auto">
            <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1536px) 390px, (min-width: 640px) 268px, 50vw" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
