import Link from "next/link";
import Brand from "./Brand";
import Icon from "./Icon";

/** Simple header and footer for pages outside the shop: sign in, sign up and information. */
export default function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-page">
        <div className="shell flex h-20 items-center justify-between">
          <Brand />
          <Link href="/" className="flex items-center gap-2 py-2 text-sm font-medium text-forest hover:underline">
            <Icon name="back" className="size-4" /> Back to Shop
          </Link>
        </div>
      </header>
      <main className="shell flex flex-1 items-center py-12">{children}</main>
      <footer className="border-t border-line bg-page">
        <div className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} Plantify. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/info/privacy-policy" className="hover:text-forest">Privacy Policy</Link>
            <Link href="/info/terms-of-service" className="hover:text-forest">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
