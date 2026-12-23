"use client";

import { useState } from "react";
import { CloseIcon, Spinner } from "../icons";
import { reportWalkthrough, REPORT_REASON_LABEL, type ReportReason } from "@/lib/api/reports";

const REASONS: ReportReason[] = ["dead_link", "wrong_info", "other"];

type Props = {
  walkthroughId: string;
  title: string;
  onClose: () => void;
};

export function ReportDialog({ walkthroughId, title, onClose }: Props) {
  const [reason, setReason] = useState<ReportReason>("dead_link");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("busy");
    setError(null);
    try {
      await reportWalkthrough(walkthroughId, reason, message);
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit report");
      setStatus("error");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report a problem"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-margin"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-surface-container-low p-5"
      >
        {status === "done" ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <p className="font-body-md text-body-md text-on-surface">Thanks — we'll look into it.</p>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-surface-container-high px-4 py-2 font-label-button text-label-button text-on-surface hover:bg-surface-container-highest"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">Report a problem</h2>
                <p className="mt-0.5 line-clamp-1 font-body-sm text-body-sm text-on-surface-variant">{title}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="shrink-0 rounded p-1 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div role="radiogroup" aria-label="Reason" className="mb-4 flex flex-col gap-2">
              {REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 transition-colors ${
                    reason === r
                      ? "border-primary bg-primary/5 text-on-surface"
                      : "border-outline-variant text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="accent-primary"
                  />
                  <span className="font-body-sm text-body-sm">{REPORT_REASON_LABEL[r]}</span>
                </label>
              ))}
            </div>

            <label className="mb-4 block">
              <span className="mb-1 block font-label-meta text-label-meta text-on-surface-variant uppercase">
                Details (optional)
              </span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                rows={3}
                className="w-full resize-y rounded-lg bg-surface-container p-3 font-body-sm text-body-sm text-on-surface outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            {error && <p className="mb-4 font-body-sm text-body-sm text-error">{error}</p>}

            <button
              type="submit"
              disabled={status === "busy"}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-2.5 font-label-button text-label-button text-on-primary-fixed hover:opacity-90 disabled:opacity-60"
            >
              {status === "busy" && <Spinner width={16} height={16} />} Submit Report
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
