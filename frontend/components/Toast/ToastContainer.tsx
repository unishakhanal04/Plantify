export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

const accents: Record<ToastType, string> = {
  success: "bg-forest",
  error: "bg-danger",
  warning: "bg-terracotta",
  info: "bg-sage",
};

export function ToastContainer({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex flex-col items-center gap-2"
    >
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="pointer-events-auto flex max-w-md items-center gap-3 border border-line bg-surface px-5 py-3 text-left text-sm text-ink shadow-lg"
        >
          <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${accents[toast.type]}`} />
          {toast.message}
        </button>
      ))}
    </div>
  );
}
