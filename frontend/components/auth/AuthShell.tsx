import Image from "next/image";
import PageFrame from "../common/PageFrame";

interface AuthShellProps {
  title: string;
  intro: string;
  image: { src: string; alt: string };
  imageFit?: "cover" | "contain";
  imageClassName?: string;
  story: string;
  note?: string;
  children: React.ReactNode;
}

export default function AuthShell({ title, intro, image, imageFit = "cover", imageClassName = "", story, note, children }: AuthShellProps) {
  return (
    <PageFrame>
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-12 lg:grid-cols-[533fr_508fr] lg:gap-[79px]">
        <div className="max-lg:hidden">
          <div className="relative h-[650px] overflow-hidden rounded-xl">
            <Image src={image.src} alt={image.alt} fill preload sizes="575px" className={`${imageFit === "contain" ? "bg-tint object-contain" : "object-cover"} ${imageClassName}`} />
          </div>
          <div className="mt-4 flex items-start justify-between gap-6">
            <p className="max-w-[340px] text-sm text-muted">{story}</p>
            {note && <p className="whitespace-nowrap text-xs font-medium leading-5 text-forest">{note}</p>}
          </div>
        </div>
        <div className="mx-auto flex h-auto w-full max-w-[510px] flex-col justify-center rounded-xl bg-surface p-6 sm:p-[46px] lg:h-[650px]">
          <h1 className="headline">{title}</h1>
          <p className="mb-6 mt-2 text-muted">{intro}</p>
          {children}
        </div>
      </div>
    </PageFrame>
  );
}
