"use client";

import Button from "../components/common/Button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="shell flex min-h-screen flex-col items-start justify-center">
      <h1 className="display">Something went wrong.</h1>
      <p className="mb-8 mt-4 text-muted">Your cart is saved on this device. Try loading the page again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
