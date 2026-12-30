import Button from "../common/Button";

/** The loading placeholder or the error message for an admin list. */
export default function LoadState({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (error) {
    return (
      <div role="alert" className="rounded-sm bg-surface p-8">
        <p className="mb-5">We could not load this. {error}</p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    );
  }
  return (
    <div role="status" className="h-48 animate-pulse rounded-sm bg-tint">
      <span className="sr-only">Loading</span>
    </div>
  );
}
