import { CheckCircleIcon, ErrorIcon } from "../icons";

export type ToastState = { message: string; kind: "success" | "error" } | null;

/** Bottom toast. Render it always; it slides in when `toast` is set. */
export function Toast({ toast }: { toast: ToastState }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed right-margin bottom-6 left-margin z-60 flex items-center gap-3 rounded-lg bg-surface-container-highest px-4 py-3 text-on-surface shadow-lg transition-all duration-300 md:left-auto md:max-w-sm ${
        toast ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"
      }`}
    >
      {toast?.kind === "error" ? (
        <ErrorIcon size={20} className="shrink-0 text-error" />
      ) : (
        <CheckCircleIcon size={20} className="shrink-0 text-primary" />
      )}
      <span className="font-body-sm text-body-sm">{toast?.message}</span>
    </div>
  );
}
