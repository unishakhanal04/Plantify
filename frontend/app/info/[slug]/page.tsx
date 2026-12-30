import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "../../../components/common/Button";
import PageFrame from "../../../components/common/PageFrame";

// Placeholders until the shop's real contact details and policies are written.
const pages: Record<string, { title: string; body: string }> = {
  "contact-us": { title: "Contact Us", body: "Our contact details are being prepared and will appear here soon." },
  "care-support": { title: "Care Support", body: "Personal care support is on its way. Until then, the care guide on our homepage covers light, water and repotting." },
  "delivery-guide": { title: "Delivery Guide", body: "Delivery areas, times and costs will be listed here before we open for orders." },
  "7-day-guarantee": { title: "7-Day Guarantee", body: "The full terms of our healthy arrival guarantee will be published here before we open for orders." },
  "privacy-policy": { title: "Privacy Policy", body: "Our privacy policy is being written and will be published here." },
  "terms-of-service": { title: "Terms of Service", body: "Our terms of service are being written and will be published here." },
  "forgot-password": { title: "Forgot your password?", body: "Password reset is not available yet. We are working on it." },
};

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: pages[(await params).slug]?.title };
}

export default async function InfoPage({ params }: Props) {
  const page = pages[(await params).slug];
  if (!page) notFound();

  return (
    <PageFrame>
      <div className="max-w-lg">
        <h1 className="headline">{page.title}</h1>
        <p className="mb-6 mt-4">{page.body}</p>
        <Link href="/" className={buttonClass()}>
          Back to Shop
        </Link>
      </div>
    </PageFrame>
  );
}
