"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "../../contexts/CartContext";
import { AuthUser } from "../../types/auth.types";
import CartDrawer from "../cart/CartDrawer";
import Brand from "../common/Brand";
import Icon from "../common/Icon";
import AccountMenu from "../home/AccountMenu";
import WishlistDrawer from "../wishlist/WishlistDrawer";

const navLinks = [
  { href: "#overview", label: "Overview" },
  { href: "#my-plants", label: "My Plants" },
  { href: "#orders", label: "Orders" },
  { href: "#care", label: "Care Schedule" },
  { href: "#account", label: "Account" },
  { href: "/shop", label: "Shop" },
];

const iconButton = "relative grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-tint";

interface DashboardHeaderProps {
  user: AuthUser;
  search: string;
  onSearch: (term: string) => void;
}

export default function DashboardHeader({ user, search, onSearch }: DashboardHeaderProps) {
  const { count } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawer, setDrawer] = useState<"bag" | "saved" | null>(null);
  const firstName = user.fullName.split(" ")[0];

  const toggleSearch = () => {
    if (searchOpen) onSearch("");
    setSearchOpen(!searchOpen);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <div className="shell flex h-20 items-center justify-between gap-2 md:gap-6">
        <Brand />
        <nav aria-label="Dashboard" className="hidden items-center gap-4 lg:flex xl:gap-8">
          {navLinks.map((link, index) => (
            <Link key={link.href} href={link.href} className={`whitespace-nowrap text-sm font-medium tracking-[0.1px] underline-offset-8 transition-colors hover:text-forest ${index === 0 ? "text-forest underline" : "text-muted"}`}>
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
            <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="py-2">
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
