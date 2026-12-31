import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell flex min-h-screen flex-col items-start justify-center">
      <h1 className="display">This page has not taken root.</h1>
      <p className="mt-4 text-muted">The link may be old, or the address may be mistyped.</p>
      <Link href="/" className="mt-8 rounded-sm bg-solid px-6 py-3 font-semibold text-white hover:bg-solid-hover hover:text-on-solid-hover active:bg-solid active:text-white">
        Back to the shop
      </Link>
    </main>
  );
}
