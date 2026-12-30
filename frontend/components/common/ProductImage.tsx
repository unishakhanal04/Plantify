import Image, { ImageProps } from "next/image";

/** Product photo. Ones uploaded by an admin come from the API, so they skip Next's image resizing. */
export default function ProductImage({ alt, ...props }: ImageProps) {
  return <Image alt={alt} unoptimized={typeof props.src === "string" && props.src.startsWith("/api/")} {...props} />;
}
