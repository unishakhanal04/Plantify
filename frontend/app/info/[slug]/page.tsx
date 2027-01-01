import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "../../../components/common/Button";
import PageFrame from "../../../components/common/PageFrame";
import CareGuide from "../../../components/home/CareGuide";
import { CONTACT, hasContact, infoPages } from "../../../lib/info-pages";

type Props = { params: Promise<{ slug: string }> };

const contactLink = "font-semibold text-forest underline underline-offset-4";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(infoPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: infoPages[(await params).slug]?.title };
}

/** Shows only the details that have been filled in. */
function ContactDetails() {
  if (!hasContact) {
    return (
      <section>
        <h2 className="mb-2 font-display text-2xl text-forest">How to reach us</h2>
        <p className="max-w-[75ch]">Our contact details are yet to be confirmed. We will add them here once they are.</p>
      </section>
    );
  }

  const details = [
    { label: "Email", value: CONTACT.email && <a href={`mailto:${CONTACT.email}`} className={contactLink}>{CONTACT.email}</a> },
    { label: "Phone", value: CONTACT.phone && <a href={`tel:+977${CONTACT.phone}`} className={contactLink}>{CONTACT.phone}</a> },
    { label: "Address", value: CONTACT.address },
    { label: "Open", value: CONTACT.hours },
  ].filter((detail) => detail.value);

  return (
    <dl className="grid gap-5 sm:grid-cols-2">
      {details.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function InfoPage({ params }: Props) {
  const { slug } = await params;
  const page = infoPages[slug];
  if (!page) notFound();

  const isContact = slug === "contact-us";

  return (
    <PageFrame>
      <div className="grid w-full gap-8 self-start lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <div>
          <h1 className="headline">{page.title}</h1>
          <p className="mt-4 max-w-lg">{page.intro}</p>
          {page.updated && <p className="mt-3 text-sm text-muted">Last updated {page.updated}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/" className={buttonClass()}>
              Back to Shop
            </Link>
            {hasContact && !isContact && (
              <Link href="/info/contact-us" className={buttonClass("outline")}>
                Contact Us
              </Link>
            )}
          </div>
          {slug === "care-support" && (
            <div className="mt-6">
              <CareGuide />
            </div>
          )}
        </div>

        {page.sections && (
          <div className="space-y-8 rounded-sm bg-surface p-6 sm:p-8">
            {isContact && <ContactDetails />}
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="mb-2 font-display text-2xl text-forest">{section.heading}</h2>
                {section.text && <p className="max-w-[75ch]">{section.text}</p>}
                {section.points && (
                  <ul className="max-w-[75ch] list-disc space-y-1.5 pl-5 marker:text-sage">
                    {section.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </PageFrame>
  );
}
