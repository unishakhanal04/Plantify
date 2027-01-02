"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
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
  const { user, ready } = useAuth();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const [drawer, setDrawer] = useState<"bag" | "saved" | null>(null);
  const [active, setActive] = useState({ home: "top", shop: "collections", cart: "" }[page]);
  const closeSearch = () => {
    setSearchOpen(false);
    searchButtonRef.current?.focus();
  };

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

  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(String(new FormData(event.currentTarget).get("search") ?? "").trim());
    setSearchOpen(false);
    searchButtonRef.current?.focus();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page">
      <div className="shell grid h-20 grid-cols-[auto_1fr_auto] items-center gap-2 md:gap-6">
        <Brand />
        <nav aria-label="Primary" className="hidden items-center justify-self-center gap-8 lg:flex">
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
        <div className="flex items-center justify-self-end sm:gap-2 md:gap-4">
          <button ref={searchButtonRef} type="button" aria-label={searchOpen ? "Close search" : "Search plants"} aria-expanded={searchOpen} aria-controls="search-panel" onClick={() => (searchOpen ? closeSearch() : setSearchOpen(true))} className={`${iconButton} aria-expanded:bg-tint`}>
            <Icon name={searchOpen ? "close" : "search"} />
          </button>
          {ready && !user ? (
            <>
              <div className="hidden items-center gap-2 lg:flex">
                <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-sm px-3 text-sm font-semibold text-forest transition-colors hover:bg-tint">
                  Sign In
                </Link>
                <Link href="/register" className={buttonClass("solid", "h-10 px-4 whitespace-nowrap")}>
                  Register
                </Link>
              </div>
              <div className="lg:hidden">
                <AccountMenu buttonClassName={iconButton} onOpenSaved={() => setDrawer("saved")} />
              </div>
            </>
          ) : (
            <AccountMenu buttonClassName={iconButton} onOpenSaved={() => setDrawer("saved")} />
          )}
          <button type="button" aria-label={`Shopping cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setDrawer("bag")} className={iconButton}>
            <Icon name="bag" />
            {count > 0 && <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-terracotta" />}
          </button>
          <button type="button" aria-label="Menu" aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)} className={`${iconButton} lg:hidden`}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <form id="search-panel" role="search" onSubmit={handleSearch} className="shell flex flex-col gap-2 pb-5 sm:flex-row">
          <input name="search" type="search" aria-label="Search our plants" maxLength={80} autoFocus autoComplete="off" placeholder="Search plants, planters..." className="field min-w-0 flex-1" />
          <Button type="submit">Search</Button>
          <button type="button" onClick={closeSearch} className="h-11 shrink-0 rounded-sm px-4 text-sm font-semibold text-muted hover:bg-tint hover:text-forest sm:px-3" aria-label="Close search">
            Close
          </button>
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
