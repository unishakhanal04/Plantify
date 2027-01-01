"use client";

import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { formatDate } from "../../lib/format";
import { AuthUser } from "../../types/auth.types";
import Button, { buttonClass } from "../common/Button";

export default function AccountCard({ user }: { user: AuthUser }) {
  const { logout } = useAuth();
  const toast = useToast();

  const details = [
    { label: "Full name", value: user.fullName },
    { label: "Email address", value: user.email },
    ...(user.createdAt ? [{ label: "Member since", value: formatDate(user.createdAt) }] : []),
    { label: "Plant care notes", value: user.careNotes ? "Interested" : "Not interested" },
  ];

  return (
    <section id="account" aria-labelledby="account-title" className="scroll-mt-28 rounded-lg border border-line bg-surface p-6 shadow-[0_8px_24px_-20px_rgb(48_43_61_/_0.45)]">
      <h2 id="account-title" className="mb-4 font-display text-2xl text-forest">
        My Account
      </h2>
      <dl className="mb-5 flex flex-col gap-3">
        {details.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="break-words text-sm font-semibold leading-5 text-forest">{value}</dd>
          </div>
        ))}
      </dl>
      <Link href="/settings" className={buttonClass("solid", "mb-3 w-full px-6")}>
        Edit details
      </Link>
      <Button
        variant="outline"
        onClick={() => {
          logout();
          toast.info("You are signed out.");
        }}
        className="w-full"
      >
        Sign out
      </Button>
    </section>
  );
}
