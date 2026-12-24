"use client";

import { ExpandMoreIcon, TuneIcon } from "../icons";
import type { SortOrder } from "@/lib/api/walkthroughs";

type Props = {
  count: number | null;
  sort: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
};

function SortSelect({ sort, onSortChange, variant }: Pick<Props, "sort" | "onSortChange"> & { variant: "mobile" | "desktop" }) {
  const mobile = variant === "mobile";
  return (
    <div className="relative inline-flex items-center">
      <select
        aria-label="Sort walkthroughs"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortOrder)}
        className={
          mobile
            ? "cursor-pointer appearance-none rounded-lg bg-surface-container-low py-1.5 pr-6 pl-space-sm font-label-meta text-label-meta text-on-surface focus:bg-surface-container focus:outline-none"
            : "cursor-pointer appearance-none rounded-lg bg-surface-container px-space-md py-space-sm pr-8 font-label-button text-label-button text-on-surface outline-none"
        }
      >
        <option value="newest">Newest</option>
        <option value="quality">Highest Quality Score</option>
      </select>
      <ExpandMoreIcon
        size={mobile ? 16 : 18}
        className={`pointer-events-none absolute text-outline ${mobile ? "right-1.5" : "right-2"}`}
      />
    </div>
  );
}

export function ResultsHeader({ count, sort, onSortChange, activeFilterCount, onOpenFilters }: Props) {
  const label = count === null ? "" : `Showing ${count} ${count === 1 ? "walkthrough" : "walkthroughs"}`;

  return (
    <>
      {/* Mobile: sticky controls bar */}
      <div className="sticky top-14 z-20 flex items-center justify-between gap-space-sm bg-surface-container-lowest/60 px-margin py-space-xs backdrop-blur-sm lg:hidden">
        <div className="flex min-w-0 items-center gap-space-sm">
          <button
            type="button"
            onClick={onOpenFilters}
            className="flex shrink-0 items-center gap-space-xs rounded-lg bg-surface-container-high px-space-sm py-1.5 font-label-button text-label-button text-on-surface transition-colors active:bg-surface-variant"
          >
            <TuneIcon size={16} className="text-primary" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>
          <span className="truncate font-label-meta text-label-meta text-on-surface-variant">{label}</span>
        </div>
        <SortSelect sort={sort} onSortChange={onSortChange} variant="mobile" />
      </div>

      {/* Desktop */}
      <div className="hidden items-center justify-between gap-space-md pb-space-xs lg:flex">
        <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">{label}</span>
        <div className="flex items-center gap-space-sm">
          <span className="font-label-meta text-label-meta uppercase tracking-wider text-outline">Sort by</span>
          <SortSelect sort={sort} onSortChange={onSortChange} variant="desktop" />
        </div>
      </div>
    </>
  );
}
