"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useToast } from "../../contexts/ToastContext";
import { useWishlist } from "../../contexts/WishlistContext";
import Icon from "../common/Icon";

const item = "block w-full rounded-sm px-3 py-2 text-left text-sm hover:bg-tint";

export default function AccountMenu({ buttonClassName, onOpenSaved, children }: { buttonClassName: string; onOpenSaved: () => void; children?: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { items: saved } = useWishlist();
  const { darkMode, toggleDarkMode } = useTheme();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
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

  const run = (action: () => void) => () => {
    setOpen(false);
    action();
  };

  return (
    <div ref={rootRef} className="relative">
      <button ref={buttonRef} type="button" aria-label="Account" aria-expanded={open} aria-controls="account-menu" onClick={() => setOpen(!open)} className={buttonClassName}>
        {children ?? <Icon name="user" />}
      </button>
      {open && (
        <div id="account-menu" className="absolute right-0 top-full z-10 mt-2 w-52 rounded-sm border border-line bg-surface p-1.5 shadow-lg">
          {user ? (
            <>
              <p className="truncate px-3 py-2 text-sm text-muted">Hi, {user.fullName.split(" ")[0]}</p>
              {user.role === "admin" && <Link href="/admin" className={item}>Admin page</Link>}
              <Link href="/dashboard" className={item} onClick={() => setOpen(false)}>My dashboard</Link>
              <Link href="/orders" className={item} onClick={() => setOpen(false)}>My orders</Link>
            </>
          ) : (
            <>
              <Link href="/login" className={item}>Sign in</Link>
              <Link href="/register" className={item}>Create an account</Link>
            </>
          )}
          <button type="button" onClick={run(onOpenSaved)} className={item}>
            Saved plants{saved.length > 0 && ` (${saved.length})`}
          </button>
          <button type="button" onClick={run(toggleDarkMode)} className={item}>
            {darkMode ? "Use light theme" : "Use dark theme"}
          </button>
          {user && (
            <button
              type="button"
              onClick={run(() => {
                logout();
                toast.info("You are signed out.");
              })}
              className={item}
            >
              Sign out
            </button>
          )}
        </div>
      )}
    </div>
  );
}
