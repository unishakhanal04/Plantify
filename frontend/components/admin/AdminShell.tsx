"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import AuthGate from "../auth/AuthGate";
import Brand from "../common/Brand";
import { buttonClass } from "../common/Button";

const navLinks = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/customers", label: "Customers" },
];

function NotAllowed() {
  return (
    <main className="shell flex min-h-screen flex-col items-start justify-center">
      <h1 className="headline">This page is for admins</h1>
      <p className="mb-6 mt-2 text-muted">Your account does not have access. You can still use your own dashboard.</p>
      <Link href="/dashboard" className={buttonClass()}>
        Go to dashboard
      </Link>
    </main>
  );
}

/** Header and access check for every admin page. The server checks the admin role again on each request. */
export default function AdminShell({ children }: { children: (token: string) => React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <AuthGate>
      {(user, token) =>
        user.role !== "admin" ? (
          <NotAllowed />
        ) : (
          <div className="flex min-h-screen flex-col">
            <header className="border-b border-line bg-page">
              <div className="shell flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
                <div className="flex items-center gap-3">
                  <Brand />
                  <span className="rounded-full bg-tint px-3 text-xs font-semibold leading-6 text-forest">Admin</span>
                </div>
                <nav aria-label="Admin" className="flex flex-wrap gap-x-4 sm:gap-x-8 md:gap-x-5 lg:gap-x-8 max-md:order-last max-md:w-full">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className="py-2 text-sm font-medium text-muted underline-offset-8 hover:text-forest aria-[current]:text-forest aria-[current]:underline"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <div className="flex items-center gap-5 text-sm font-medium text-forest">
                  <Link href="/" className="py-2 hover:underline">
                    View shop
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      router.replace("/login");
                    }}
                    className="py-2 hover:underline"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </header>
            <main className="shell flex-1 py-10">{children(token)}</main>
          </div>
        )
      }
    </AuthGate>
  );
}
