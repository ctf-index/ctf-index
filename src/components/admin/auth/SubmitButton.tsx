import type { ReactNode } from "react";
import { Spinner } from "../../icons";

export function SubmitButton({ loading, children }: { loading: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-11 w-full items-center justify-center gap-space-sm rounded-lg bg-primary font-label-button text-label-button font-semibold text-on-primary transition-colors hover:bg-primary-fixed-dim active:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading && <Spinner className="h-4 w-4 animate-spin text-on-primary" />}
      {children}
    </button>
  );
}
