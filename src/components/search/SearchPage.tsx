"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "../icons";
import { useCategories } from "@/hooks/useCategories";
import { useWalkthroughSearch } from "@/hooks/useWalkthroughSearch";
import type { SortOrder } from "@/lib/api/walkthroughs";
import type { Difficulty } from "@/lib/schemas/walkthrough";
import { FilterPanel } from "./FilterPanel";
import { FilterSheet } from "./FilterSheet";
import { ResultsHeader } from "./ResultsHeader";
import { SearchHeader } from "./SearchHeader";
import { SearchResultCard } from "./SearchResultCard";

export function SearchPage() {
  const [q, setQ] = useState("");
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOrder>("newest");
  const [sheetOpen, setSheetOpen] = useState(false);

  const categories = useCategories();
  const { state, loadingMore, loadMoreFailed, loadMore, retry, retryLoadMore } = useWalkthroughSearch({
    q,
    difficulties,
    categories: categoryIds,
    sort,
  });

  const activeFilterCount = difficulties.length + categoryIds.length;
  const hasAnyFilter = activeFilterCount > 0 || q.trim() !== "";

  const clearAll = useCallback(() => {
    setQ("");
    setDifficulties([]);
    setCategoryIds([]);
  }, []);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  // Infinite scroll: load the next page when the sentinel scrolls into view
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && loadMore(),
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  const count = state.status === "ready" ? (state.total ?? state.items.length) : null;

  return (
    <>
      <SearchHeader q={q} onChange={setQ} />

      <section className="w-full lg:py-space-xl">
        <div className="mx-auto max-w-340 lg:px-margin-lg">
          <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
            <FilterPanel
              categoriesState={categories}
              selectedCategories={categoryIds}
              selectedDifficulties={difficulties}
              onCategoriesChange={setCategoryIds}
              onDifficultiesChange={setDifficulties}
              onClear={clearAll}
            />

            <div className="flex flex-col lg:col-span-9 lg:gap-space-lg">
              <ResultsHeader
                count={count}
                sort={sort}
                onSortChange={setSort}
                activeFilterCount={activeFilterCount}
                onOpenFilters={() => setSheetOpen(true)}
              />

              <div className="flex flex-col gap-space-md px-margin pt-space-sm pb-space-lg lg:p-0">
                {state.status === "loading" && (
                  <div className="flex items-center justify-center gap-space-sm py-space-xl text-on-surface-variant">
                    <Spinner />
                    <span className="font-body-md text-body-md">Loading...</span>
                  </div>
                )}

                {state.status === "error" && (
                  <div className="flex flex-col items-center gap-space-md rounded-xl bg-surface-container px-space-md py-space-xl text-center">
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{state.message}</p>
                    <button
                      type="button"
                      onClick={retry}
                      className="rounded-lg bg-surface-container-high px-space-md py-space-sm font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-bright"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {state.status === "ready" && state.items.length === 0 && (
                  <div className="flex flex-col items-center justify-center rounded-xl bg-surface-container px-space-md py-space-xl text-center">
                    <h3 className="mb-1 font-headline-sm text-headline-sm font-medium text-on-surface">
                      No Matching Walkthroughs
                    </h3>
                    <p className="mb-space-md max-w-xs font-body-sm text-body-sm text-on-surface-variant">
                      Try searching for terms like &quot;Reentrancy&quot;, &quot;Storage&quot;, &quot;TWAP&quot;, or reset
                      filters.
                    </p>
                    {hasAnyFilter && (
                      <button
                        type="button"
                        onClick={clearAll}
                        className="rounded bg-surface-container-highest px-space-md py-1.5 font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-bright"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                )}

                {state.status === "ready" &&
                  state.items.map((w) => <SearchResultCard key={w.id} walkthrough={w} />)}

                {state.status === "ready" && state.nextCursor && (
                  <div
                    ref={sentinelRef}
                    className="flex w-full items-center justify-center py-space-md text-on-surface-variant lg:py-space-xl"
                  >
                    {loadMoreFailed ? (
                      <button
                        type="button"
                        onClick={retryLoadMore}
                        className="rounded-lg bg-surface-container-high px-space-md py-space-sm font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-bright"
                      >
                        Couldn&apos;t load more. Try again
                      </button>
                    ) : (
                      loadingMore && (
                        <div className="flex items-center gap-space-xs lg:gap-space-sm">
                          <Spinner className="h-4 w-4 animate-spin text-primary lg:h-5 lg:w-5" />
                          <span className="font-label-meta text-label-meta text-on-surface-variant lg:font-body-md lg:text-body-md">
                            Loading more...
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <FilterSheet
        open={sheetOpen}
        onClose={closeSheet}
        categoriesState={categories}
        appliedCategories={categoryIds}
        appliedDifficulties={difficulties}
        onApply={({ categories: c, difficulties: d }) => {
          setCategoryIds(c);
          setDifficulties(d);
        }}
      />
    </>
  );
}
