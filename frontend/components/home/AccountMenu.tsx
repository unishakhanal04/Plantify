"use client";

import Link from "next/link";
import { KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useToast } from "../../contexts/ToastContext";
import { useWishlist } from "../../contexts/WishlistContext";
import Icon, { IconName } from "../common/Icon";

/** Smallest gap between the menu and the side of the screen. */
const EDGE = 12;

const itemClass =
  "group/item flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-tint hover:text-forest focus-visible:bg-tint focus-visible:-outline-offset-2";

function ItemContent({ icon, children }: { icon: IconName; children: React.ReactNode }) {
  return (
    <>
      <Icon name={icon} className="size-[18px] shrink-0 text-sage transition-colors group-hover/item:text-forest" />
      <span className="min-w-0">{children}</span>
    </>
  );
}

interface AccountMenuProps {
  buttonClassName: string;
  onOpenSaved: () => void;
  children?: React.ReactNode;
}

export default function AccountMenu({ buttonClassName, onOpenSaved, children }: AccountMenuProps) {
  const { user, logout } = useAuth();
  const { items: saved } = useWishlist();
  const { darkMode, toggleDarkMode } = useTheme();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<"first" | "last" | null>(null);

  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Sits centred under the icon, and moves sideways only when the screen is too narrow for that.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const menu = menuRef.current;
      const button = buttonRef.current;
      if (!menu || !button) return;
      const { left, width } = button.getBoundingClientRect();
      const furthest = document.documentElement.clientWidth - EDGE - menu.offsetWidth;
      const target = Math.max(EDGE, Math.min(left + width / 2 - menu.offsetWidth / 2, furthest));
      menu.style.left = `${target - left}px`;
    };
    place();
    const target = focusOnOpen.current;
    focusOnOpen.current = null;
    if (target) items().at(target === "first" ? 0 : -1)?.focus();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [open]);

  const openWithKeyboard = (target: "first" | "last") => {
    focusOnOpen.current = target;
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!open) {
      if (!step) return;
      event.preventDefault();
      return openWithKeyboard(step === 1 ? "first" : "last");
    }
    const list = items();
    const current = list.indexOf(document.activeElement as HTMLElement);
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = list.length - 1;
    else if (step) next = current === -1 ? (step === 1 ? 0 : list.length - 1) : (current + step + list.length) % list.length;
    else return;
    event.preventDefault();
    list[next]?.focus();
  };

  const close = () => setOpen(false);

  const run = (action: () => void) => () => {
    close();
    // The menu is about to disappear, so give the focus back before anything else takes it.
    buttonRef.current?.focus();
    action();
  };

  return (
    <div
      ref={rootRef}
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        // Tabbing past the last item closes the menu.
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) close();
      }}
      className="relative"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="Account"
        aria-expanded={open}
        aria-controls="account-menu"
        // A click made with Enter or Space has no pointer detail.
        onClick={(event) => (open ? close() : event.detail === 0 ? openWithKeyboard("first") : setOpen(true))}
        className={`${buttonClassName} aria-expanded:bg-tint`}
      >
        {children ?? <Icon name="user" />}
      </button>
      {open && (
        <div
          ref={menuRef}
          id="account-menu"
          className="absolute left-0 top-full z-10 mt-2.5 max-h-[calc(100dvh-6rem)] w-60 max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-line bg-page p-2 shadow-[0_16px_40px_-16px_rgb(48_43_61_/_0.28)]"
        >
          {user ? (
            <>
              <p className="truncate px-3 pb-2 pt-1.5 text-sm text-muted">Hi, {user.fullName.split(" ")[0]}</p>
              {user.role === "admin" && (
                <Link href="/admin" onClick={close} className={itemClass}>
                  <ItemContent icon="shield">Admin page</ItemContent>
                </Link>
              )}
              <Link href="/dashboard" onClick={close} className={itemClass}>
                <ItemContent icon="leaf">My Account</ItemContent>
              </Link>
              <Link href="/orders" onClick={close} className={itemClass}>
                <ItemContent icon="box">My Orders</ItemContent>
              </Link>
              <Link href="/settings" onClick={close} className={itemClass}>
                <ItemContent icon="sliders">Settings</ItemContent>
              </Link>
            </>
          ) : (
            <>
              <div className="px-3 pb-3 pt-2">
                <p className="font-semibold text-forest">Welcome to Plantify</p>
                <p className="mt-1 text-xs leading-5 text-muted">Sign in or create an account to manage your plants and orders.</p>
              </div>
              <Link href="/register" onClick={close} className="flex min-h-11 w-full items-center justify-center rounded-lg bg-solid px-3 text-sm font-semibold text-white transition-colors hover:bg-solid-hover hover:text-on-solid-hover">
                Create an Account
              </Link>
              <Link href="/login" onClick={close} className="mt-1 flex min-h-11 w-full items-center justify-center rounded-lg border border-forest px-3 text-sm font-semibold text-forest transition-colors hover:bg-tint">
                Sign In
              </Link>
            </>
          )}
          <div className="mt-2 border-t border-line pt-2">
            <button type="button" onClick={run(onOpenSaved)} className={itemClass}>
              <ItemContent icon="heart">Wishlist{saved.length > 0 && ` (${saved.length})`}</ItemContent>
            </button>
            <button type="button" onClick={run(toggleDarkMode)} className={itemClass}>
              <ItemContent icon={darkMode ? "sun" : "moon"}>{darkMode ? "Switch to light theme" : "Switch to dark theme"}</ItemContent>
            </button>
            {user && (
              <button
                type="button"
                onClick={run(() => {
                  logout();
                  toast.info("You are signed out.");
                })}
                className={itemClass}
              >
                <ItemContent icon="signOut">Sign out</ItemContent>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
