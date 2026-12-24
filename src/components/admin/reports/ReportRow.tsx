"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon, Spinner } from "../../icons";
import type { AdminReport, ReportReason } from "@/lib/schemas/admin";
import { timeAgo } from "@/lib/time";

const REASON_STYLE: Record<ReportReason, { label: string; cls: string }> = {
  dead_link: { label: "Dead Link", cls: "bg-error-container/40 text-error" },
  wrong_info: { label: "Wrong Info", cls: "bg-tertiary-container/20 text-tertiary" },
  other: { label: "Other", cls: "bg-surface-container-high text-on-surface-variant" },
};

type Props = {
  report: AdminReport;
  resolved: boolean;
  onToggle: () => Promise<void>;
};

export function ReportRow({ report: r, resolved, onToggle }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const style = REASON_STYLE[r.reason];

  async function handleToggle() {
    setBusy(true);
    setError(null);
    try {
      await onToggle();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update report");
      setBusy(false);
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-xl bg-surface-container-low p-4 md:flex-row md:items-start md:justify-between md:gap-4 md:rounded-lg">
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span className={`rounded px-2 py-0.5 font-label-meta text-label-meta font-medium uppercase ${style.cls}`}>
            {style.label}
          </span>
          <span className="font-label-meta text-label-meta text-outline">{timeAgo(r.createdAt)}</span>
        </div>

        <Link
          href={`/admin/review/${r.walkthrough.id}`}
          className="font-headline-sm text-headline-sm text-on-surface hover:text-primary hover:underline"
        >
          {r.walkthrough.title}
        </Link>
        <p className="mt-0.5 truncate font-label-code text-label-code text-on-surface-variant">{r.walkthrough.link}</p>

        {r.message && (
          <p className="mt-2 rounded-lg bg-surface-container p-2.5 font-body-sm text-body-sm text-on-surface-variant">
            {r.message}
          </p>
        )}
        {error && <p className="mt-2 font-body-sm text-body-sm text-error">{error}</p>}
      </div>

      <button
        type="button"
        onClick={() => void handleToggle()}
        disabled={busy}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-2 font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-60"
      >
        {busy ? <Spinner height={14} width={14} /> : <CheckIcon size={15} />}
        {resolved ? "Reopen" : "Mark Resolved"}
      </button>
    </article>
  );
}
