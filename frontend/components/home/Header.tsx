"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useCart } from "../../contexts/CartContext";
import CartDrawer from "../cart/CartDrawer";
import Brand from "../common/Brand";
import Button, { buttonClass } from "../common/Button";
import Icon from "../common/Icon";
import WishlistDrawer from "../wishlist/WishlistDrawer";
import AccountMenu from "./AccountMenu";

const navLinks = [
  { id: "top", label: "Home", href: "/#top" },
  { id: "collections", label: "Collections", href: "/shop" },
  { id: "plant-care", label: "Plant Care", href: "/#plant-care" },
  { id: "about", label: "About", href: "/#about" },
];

const iconButton = "relative grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-tint";

export default function Header({ onSearch, page = "home" }: { onSearch: (term: string) => void; page?: "home" | "shop" | "cart" }) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawer, setDrawer] = useState<"bag" | "saved" | null>(null);
  const [active, setActive] = useState({ home: "top", shop: "collections", cart: "" }[page]);

  // Underline the section that is currently in view.
  useEffect(() => {
    if (page !== "home") return;
    const sections = navLinks.slice(1).flatMap(({ id }) => document.getElementById(id) ?? []);
    const update = () => {
      const line = window.innerHeight / 3;
      const current = sections.find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      setActive(current?.id ?? "top");
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [page]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(String(new FormData(event.currentTarget).get("search") ?? "").trim());
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <div className="shell flex h-20 items-center justify-between gap-2 md:gap-6">
        <Brand />
        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              aria-current={active === link.id ? "location" : undefined}
              className="whitespace-nowrap text-sm font-medium tracking-[0.1px] text-muted underline-offset-8 transition-colors hover:text-forest aria-[current]:text-forest aria-[current]:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center sm:gap-2 md:gap-4">
          <button type="button" aria-label="Search plants" aria-expanded={searchOpen} aria-controls="search-panel" onClick={() => setSearchOpen(!searchOpen)} className={iconButton}>
            <Icon name="search" />
          </button>
          <AccountMenu buttonClassName={iconButton} onOpenSaved={() => setDrawer("saved")} />
          <button type="button" aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setDrawer("bag")} className={iconButton}>
            <Icon name="bag" />
            {count > 0 && <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-terracotta" />}
          </button>
          <Link href="/shop" className={`${buttonClass("solid", "px-4 !h-10 whitespace-nowrap")} max-sm:hidden`}>
            Shop Now
          </Link>
          <button type="button" aria-label="Menu" aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)} className={`${iconButton} lg:hidden`}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <form id="search-panel" role="search" onSubmit={handleSearch} className="shell flex gap-2 pb-5">
          <input name="search" type="search" aria-label="Search our plants" maxLength={80} autoFocus autoComplete="off" placeholder="Try “monstera” or “succulent”" className="field flex-1" />
          <Button type="submit">Search</Button>
        </form>
      )}

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile" className="shell flex flex-col gap-1 border-t border-line py-4 lg:hidden">
          {navLinks.map((link) => (
            <Link key={link.id} href={link.href} onClick={() => setMenuOpen(false)} className="py-2">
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
