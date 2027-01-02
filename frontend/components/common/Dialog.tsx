"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icon";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: "drawer" | "modal" | "message";
  showHeader?: boolean;
  className?: string;
  children: React.ReactNode;
}

const variants = {
  drawer: "ml-auto mr-0 h-dvh max-h-none w-full max-w-md",
  modal: "m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl rounded-sm",
  message: "m-auto w-[calc(100%-2rem)] max-w-md rounded-sm",
};

/** Native <dialog>: the browser handles focus trapping, Escape and focus return. */
export default function Dialog({ open, onClose, title, variant = "drawer", showHeader = true, className = "", children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={(event) => {
        // React also reports a dialog opened inside this one, which must not close both.
        if (event.target === event.currentTarget) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`bg-page text-ink ${variants[variant]} ${className}`}
    >
      {open && (
        <div className="flex h-full flex-col">
          {showHeader && (
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="font-display text-2xl text-forest">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center text-forest">
                <Icon name="close" />
              </button>
            </div>
          )}
          {children}
        </div>
      )}
    </dialog>
  );
}
