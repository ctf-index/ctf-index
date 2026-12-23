"use client";

import Link from "next/link";
import { useState } from "react";
import { EditIcon, OpenInNewIcon, Spinner } from "../../icons";
import { updateWalkthrough } from "@/lib/api/admin";
import type { AdminWalkthrough } from "@/lib/schemas/admin";
import { timeAgo } from "@/lib/time";

const DIFFICULTY: Record<string, { label: string; cls: string }> = {
  beginner: { label: "Beginner", cls: "bg-primary-container/15 text-primary" },
  intermediate: {
    label: "Intermediate",
    cls: "bg-tertiary-container/20 text-tertiary",
  },
  advanced: { label: "Advanced", cls: "bg-error-container/40 text-error" },
};

const MAX_CHIPS = 3;

type Props = {
  walkthrough: AdminWalkthrough;
  onUnpublished: (w: AdminWalkthrough) => void;
  onError: (message: string) => void;
};

export function PublishedRow({
  walkthrough: w,
  onUnpublished,
  onError,
}: Props) {
  const [step, setStep] = useState<"idle" | "confirm" | "busy">("idle");
  const diff = w.difficulty ? DIFFICULTY[w.difficulty] : null;
  const dead = w.link_status === "dead";
  const stamp = w.updatedAt ?? w.createdAt;
  const shown = w.categories.slice(0, MAX_CHIPS);
  const more = w.categories.length - shown.length;

  async function unpublish() {
    setStep("busy");
    try {
      // Moves it back to the review queue; the walkthrough and its data are kept.
      await updateWalkthrough(w.id, { status: "pending" });
      onUnpublished(w);
    } catch (e) {
      onError(e instanceof Error ? e.message : "Could not unpublish");
      setStep("idle");
    }
  }

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-outline-variant bg-surface-container-low p-4 transition-colors hover:border-primary/50 lg:flex-row lg:items-center lg:rounded-lg lg:border-0 lg:hover:bg-surface-container">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {diff && (
            <span
              className={`rounded px-2 py-0.5 font-label-meta text-label-meta uppercase ${diff.cls}`}
            >
              {diff.label}
            </span>
          )}
          <span className="font-label-code text-label-code text-outline">
            Score {Math.round(w.quality_score ?? 0)}/10
          </span>
          <span className="text-outline/30">•</span>
          <span
            className={`inline-flex items-center gap-1.5 font-label-code text-label-code ${dead ? "text-error" : "text-primary"}`}
          >
            <span
              className={`size-1.5 rounded-full ${dead ? "bg-error" : "bg-primary"}`}
            />
            {dead ? "Dead" : "Alive"}
          </span>
          {stamp && (
            <>
              <span className="text-outline/30">•</span>
              <span className="font-body-sm text-body-sm text-outline">
                Published {timeAgo(stamp)}
              </span>
              <span className="text-outline/30">|</span>
              <span className="font-body-sm text-body-sm text-outline">
                Added By {w.addedBy?.username}
              </span>
              <span className="text-outline/30">•</span>
              <span className="font-body-sm text-body-sm text-outline">
                Reviewed By {w.reviewedBy?.username}
              </span>
            </>
          )}
        </div>

        <h2 className="font-headline-sm text-headline-sm leading-snug text-on-surface lg:truncate">
          {w.title}
        </h2>
        <a
          href={w.link}
          target="_blank"
          rel="noopener noreferrer"
          title="Open in a new tab to preview"
          className="inline-flex max-w-full items-center gap-1 font-label-code text-[11px] text-primary hover:underline md:text-label-code md:text-on-surface-variant md:hover:text-primary"
        >
          <span className="truncate">{w.link}</span>
          <OpenInNewIcon size={12} className="shrink-0" />
        </a>

        {w.categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {shown.map((c) => (
              <span
                key={c.id}
                className="rounded bg-surface-container-high px-2 py-0.5 font-label-meta text-label-meta text-on-surface-variant uppercase"
              >
                {c.name}
              </span>
            ))}
            {more > 0 && (
              <span className="rounded bg-surface-container px-2 py-0.5 font-label-meta text-label-meta text-outline">
                +{more}
              </span>
            )}
          </div>
        )}
      </div>

      {step === "idle" ? (
        <div className="grid shrink-0 grid-cols-2 gap-2 lg:flex lg:self-center">
          <Link
            href={`/admin/review/${w.id}`}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-container-high lg:rounded"
          >
            <EditIcon size={16} className="text-outline" /> Edit
          </Link>
          <button
            type="button"
            onClick={() => setStep("confirm")}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-surface-container px-3 font-label-button text-label-button text-outline transition-colors hover:bg-surface-container-high hover:text-error lg:rounded"
          >
            Unpublish
          </button>
        </div>
      ) : (
        <div className="flex shrink-0 flex-col gap-2 lg:items-end">
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Move back to the review queue?
          </span>
          <div className="grid grid-cols-2 gap-2 lg:flex">
            <button
              type="button"
              disabled={step === "busy"}
              onClick={() => setStep("idle")}
              className="h-9 rounded-lg bg-surface-container px-3 font-label-button text-label-button text-on-surface hover:bg-surface-container-high disabled:opacity-60 lg:rounded"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={step === "busy"}
              onClick={() => void unpublish()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-error-container px-3 font-label-button text-label-button text-on-error-container hover:opacity-90 disabled:opacity-60 lg:rounded"
            >
              {step === "busy" && <Spinner width={14} height={14} />} Unpublish
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
