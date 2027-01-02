"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { AuthUser } from "../../types/auth.types";
import CartDrawer from "../cart/CartDrawer";
import Brand from "../common/Brand";
import Icon from "../common/Icon";
import AccountMenu from "../home/AccountMenu";
import WishlistDrawer from "../wishlist/WishlistDrawer";
import { notificationService } from "../../services/notification.service";

const navLinks = [
  { href: "#overview", label: "Overview" },
  { href: "#my-plants", label: "My Plants" },
  { href: "#orders", label: "Orders" },
  { href: "/dashboard/care-calendar", label: "Care Schedule" },
  { href: "/settings", label: "Account" },
  { href: "/shop", label: "Shop" },
];

const iconButton = "relative grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-tint";

interface DashboardHeaderProps {
  user: AuthUser;
  search: string;
  onSearch: (term: string) => void;
  token: string;
}

export default function DashboardHeader({ user, search, onSearch, token }: DashboardHeaderProps) {
  const { count } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawer, setDrawer] = useState<"bag" | "saved" | null>(null);
  const [activeSection, setActiveSection] = useState("#overview");
  const [unread, setUnread] = useState(0);
  const firstName = user.fullName.split(" ")[0];

  useEffect(() => {
    const controller = new AbortController();
    notificationService.unreadCount(token, controller.signal).then((result) => setUnread(result.count)).catch(() => undefined);
    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    const sections = ["overview", "care", "my-plants", "orders"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target.id) setActiveSection(`#${visible.target.id}`);
    }, { rootMargin: "-96px 0px -55% 0px", threshold: [0.1, 0.4, 0.8] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const toggleSearch = () => {
    if (searchOpen) onSearch("");
    setSearchOpen(!searchOpen);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <div className="shell flex h-20 items-center justify-between gap-2 md:gap-6">
        <Brand />
        <nav aria-label="Dashboard" className="hidden items-center gap-4 lg:flex xl:gap-8">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} aria-current={activeSection === link.href ? "page" : undefined} className={`whitespace-nowrap rounded-sm text-sm font-medium tracking-[0.1px] underline-offset-8 transition-colors hover:text-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid ${activeSection === link.href ? "text-forest underline" : "text-muted"}`}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center sm:gap-2 md:gap-4">
          <button type="button" aria-label="Search my plants" aria-expanded={searchOpen} aria-controls="plant-search" onClick={toggleSearch} className={iconButton}>
            <Icon name={searchOpen ? "close" : "search"} />
          </button>
          <button type="button" aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setDrawer("bag")} className={iconButton}>
            <Icon name="bag" />
            {count > 0 && <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-terracotta" />}
          </button>
          <Link href="/dashboard/notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} className={iconButton}>
            <Icon name="bell" />
            {unread > 0 && <span aria-hidden="true" className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-terracotta px-1 text-[9px] font-bold leading-4 text-white">{unread > 9 ? "9+" : unread}</span>}
          </Link>
          <AccountMenu
            buttonClassName="flex h-9 items-center gap-2 rounded-full bg-surface pr-3 max-[359px]:pr-0 text-sm font-semibold text-forest hover:bg-tint"
            onOpenSaved={() => setDrawer("saved")}
          >
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-solid text-white">
              {firstName[0]?.toUpperCase()}
            </span>
            <span className="max-w-24 truncate max-sm:hidden">{firstName}</span>
            <Icon name="chevron" className="size-3.5 max-[359px]:hidden" />
          </AccountMenu>
          <button type="button" aria-label="Menu" aria-expanded={menuOpen} aria-controls="dashboard-nav" onClick={() => setMenuOpen(!menuOpen)} className={`${iconButton} lg:hidden`}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div id="plant-search" className="shell pb-5">
          <input type="search" aria-label="Search my plants" autoFocus autoComplete="off" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search by plant or room" className="field" />
        </div>
      )}

      {menuOpen && (
        <nav id="dashboard-nav" aria-label="Mobile" className="shell flex flex-col gap-1 border-t border-line py-4 lg:hidden">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} aria-current={activeSection === link.href ? "page" : undefined} onClick={() => setMenuOpen(false)} className="py-2 aria-[current]:font-semibold aria-[current]:text-forest">
              {link.label}
            </Link>
          ))}
        </nav>
      )}

      <CartDrawer open={drawer === "bag"} onClose={() => setDrawer(null)} />
      <WishlistDrawer open={drawer === "saved"} onClose={() => setDrawer(null)} />
    </header>
  );
}
