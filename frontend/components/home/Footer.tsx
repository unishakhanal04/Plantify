import Link from "next/link";
import Brand from "../common/Brand";

const groups = [
  {
    title: "Home",
    links: [
      { href: "/#about", label: "About Us" },
      { href: "/shop", label: "Collections" },
      { href: "/#plant-care", label: "Plant Care" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/info/contact-us", label: "Contact Us" },
      { href: "/info/care-support", label: "Care Support" },
      { href: "/info/delivery-guide", label: "Delivery Guide" },
    ],
  },
  {
    title: "Policies",
    links: [
      // Add { href: "/info/7-day-guarantee", label: "7-Day Guarantee" } here once the policy is confirmed.
      { href: "/info/privacy-policy", label: "Privacy Policy" },
      { href: "/info/terms-of-service", label: "Terms of Service" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-page">
      <div className="shell grid gap-x-8 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="flex flex-col items-start gap-2">
          <Brand />
          <p className="max-w-xs text-muted">Thoughtfully chosen indoor plants and ceramic planters for calmer everyday spaces.</p>
          <p className="pt-2 text-xs tracking-[0.4px] text-muted">© {new Date().getFullYear()} Plantify. All rights reserved.</p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title} className="flex flex-col items-start gap-1">
            <p className="mb-1 text-sm font-semibold text-forest">{group.title}</p>
            {group.links.map((link) => (
              <Link key={link.href} href={link.href} className="text-muted hover:text-forest">
                {link.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
    </footer>
  );
}
