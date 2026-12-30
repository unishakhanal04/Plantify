import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="inline-flex shrink-0 rounded-sm">
      <Image src="/images/logo.png" alt="Plantify" width={674} height={265} sizes="150px" loading="eager" className="h-12 w-auto md:h-14 dark:brightness-0 dark:invert" />
    </Link>
  );
}
