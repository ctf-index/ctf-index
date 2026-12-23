import { ArrowOutwardIcon, FlagIcon, StarIcon } from "../icons";
import { getWalkthroughHref } from "@/lib/walkthroughLink";
import type { Difficulty, PublicWalkthrough } from "@/lib/schemas/walkthrough";
import { ReportDialog } from "../public/ReportDialog";
import { useState } from "react";

const BADGE: Record<Difficulty, { box: string; dot: string }> = {
  beginner: {
    box: "bg-surface-container-highest text-primary lg:bg-surface-container-lowest",
    dot: "bg-primary",
  },
  intermediate: {
    box: "bg-secondary-container text-on-secondary-container lg:bg-surface-container-lowest lg:text-tertiary-container",
    dot: "bg-tertiary-container",
  },
  advanced: {
    box: "bg-error-container text-on-error-container lg:bg-surface-container-lowest lg:text-error",
    dot: "bg-error",
  },
};

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  beginner: "bg-on-primary-container text-primary md:bg-primary/10",
  intermediate:
    "bg-secondary-container text-secondary-fixed md:bg-tertiary-container/20 md:text-tertiary-fixed-dim",
  advanced: "bg-error-container text-error md:bg-error-container/40",
};

/** One responsive card: compact with a full-width button on mobile, roomier row layout from lg. */
export function SearchResultCard({
  walkthrough: w,
}: {
  walkthrough: PublicWalkthrough;
}) {
  const href = getWalkthroughHref(w);
  const [reporting, setReporting] = useState(false);

  return (
    <article className="group rounded-xl bg-surface-container p-space-md shadow-sm transition-all duration-150 md:bg-surface-container-low md:p-6 md:shadow-none md:hover:bg-surface-container">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 flex-1">
          {(w.difficulty || w.quality_score != null) && (
            <div className="mb-2.5 flex items-center justify-between md:justify-start md:gap-3">
              {w.difficulty ? (
                <span
                  className={`inline-flex items-center rounded px-2 py-0.5 font-label-meta text-label-meta font-medium capitalize md:rounded-full md:px-2.5 md:uppercase ${DIFFICULTY_STYLES[w.difficulty]}`}
                >
                  {w.difficulty}
                </span>
              ) : (
                <span />
              )}
              {w.quality_score != null && (
                <span className="inline-flex items-center gap-1 font-label-meta text-label-meta text-tertiary-container md:text-tertiary-fixed-dim">
                  <StarIcon size={15} />
                  Rating: {w.quality_score.toFixed(1)} / 10
                </span>
              )}
            </div>
          )}

          <h3 className="mb-2 font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface transition-colors md:font-medium md:group-hover:text-primary">
            {w.title}
          </h3>

          {w.description && (
            <p className="mb-4 line-clamp-2 font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
              {w.description}
            </p>
          )}

          {w.categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
              {w.categories.map((c) => (
                <span
                  key={c.id}
                  className="rounded bg-surface-container-highest px-2 py-0.5 font-label-meta text-label-meta uppercase text-on-surface-variant md:bg-surface-container-highest/60 md:px-2.5 md:py-1 md:font-label-code md:text-[11px] md:tracking-wider md:text-secondary"
                >
                  {c.name}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 md:flex-col md:items-end md:gap-2 md:self-center">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link inline-flex items-center gap-1.5 py-1 font-label-button text-label-button text-primary transition-colors md:rounded-lg md:bg-surface-container-high md:px-4 md:py-2 md:text-on-surface md:hover:bg-primary md:hover:text-on-primary"
          >
            <span>View Walkthrough</span>
            <ArrowOutwardIcon size={16} className="transition-transform group-hover/link:translate-x-0.5" />
          </a>

          <button
            type="button"
            onClick={() => setReporting(true)}
            title="Report a problem with this walkthrough"
            className="inline-flex items-center gap-1 rounded p-1 font-label-meta text-label-meta text-on-surface-variant transition-colors hover:text-error md:px-1 md:py-0.5"
          >
            <FlagIcon size={13} />
            <span className="md:hidden">Report</span>
          </button>
        </div>
      </div>

      {reporting && (
        <ReportDialog walkthroughId={w.id} title={w.title} onClose={() => setReporting(false)} />
      )}
    </article>
  );
}