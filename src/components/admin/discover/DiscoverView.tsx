"use client";

import { useCallback, useState, type FormEvent } from "react";
import { SearchIcon } from "../../icons";
import { addWalkthroughToQueue } from "@/lib/api/admin";
import { useDiscoverSearch } from "@/hooks/useDiscoverSearch";
import type { DiscoverResult } from "@/lib/schemas/admin";
import { EmptyState, ErrorState, LoadingState } from "./DiscoverStates";
import { ResultCard, type AddStatus } from "./ResultCard";

type AddEntry = { status: AddStatus; error?: string };

export function DiscoverView() {
  const [query, setQuery] = useState("");
  const [searchResultlimit, setSearchResultlimit] = useState(10);
  const { state, search } = useDiscoverSearch();
  // Keyed by link, kept across searches so already-added results stay marked
  const [added, setAdded] = useState<Record<string, AddEntry>>({});

  const loading = state.status === "loading";

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!loading) search(query, searchResultlimit);
  }

  const runQuickQuery = useCallback(
    (q: string) => {
      setQuery(q);
      search(q, searchResultlimit);
    },
    [search],
  );

  const addToQueue = useCallback(async (result: DiscoverResult) => {
    setAdded((prev) => ({ ...prev, [result.link]: { status: "adding" } }));
    try {
      const outcome = await addWalkthroughToQueue(result);
      setAdded((prev) => ({ ...prev, [result.link]: { status: outcome } }));
    } catch (err: unknown) {
      setAdded((prev) => ({
        ...prev,
        [result.link]: {
          status: "error",
          error: err instanceof Error ? err.message : "Something went wrong",
        },
      }));
    }
  }, []);

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col gap-space-xs pt-5 pb-space-md md:pt-0 md:pb-space-lg">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-semibold tracking-tight text-on-surface md:font-headline-lg md:text-headline-lg">
          Discover
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant md:max-w-2xl">
          Search the web for new writeups to review.
        </p>
      </div>

      <section className="mb-space-md w-full md:mb-space-lg">
        <div className="rounded-xl transition-all md:bg-surface-container-low md:p-space-sm md:shadow-sm md:focus-within:bg-surface-container">
          <form
            onSubmit={onSubmit}
            className="flex flex-col items-stretch gap-space-sm md:flex-row md:items-center"
          >
            <div className="relative flex flex-1 items-center">
              <SearchIcon
                size={20}
                className="pointer-events-none absolute left-space-md text-on-surface-variant"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                autoFocus
                aria-label="Search the web for writeups"
                placeholder="e.g. read-only reentrancy curve stableswap"
                className="w-full rounded-lg bg-surface-container-low py-2.5 pr-space-md pl-10 font-label-code text-label-code text-on-surface outline-none transition-colors selection:bg-primary-container selection:text-on-primary-container placeholder:text-outline focus-visible:ring-1 focus-visible:ring-primary-container/60 md:bg-surface-container-lowest md:py-3"
              />
              <div className="absolute right-space-sm hidden items-center gap-1 md:flex">
                <div className="z-40 rounded bg-surface-container-high  py-0.5 font-label-meta text-[10px] text-on-surface-variant">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={searchResultlimit}
                    onChange={(e) => {
                      const n = e.target.valueAsNumber;
                      setSearchResultlimit(Number.isNaN(n) ? 1 : n);
                    }}
                    aria-label="Number of results"
                    className="w-8 bg-transparent text-center text-on-surface outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex shrink-0 items-center justify-center gap-space-xs rounded-lg bg-primary px-space-md py-2.5 font-label-button text-label-button text-on-primary transition-colors hover:bg-primary-fixed active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 md:px-space-xl md:py-3"
            >
              <SearchIcon size={18} />
              <span>Search</span>
            </button>
          </form>
        </div>
      </section>

      {state.status === "ready" && state.results.length > 0 && (
        <div className="pb-space-sm">
          <span className="font-label-meta text-label-meta text-on-surface-variant">
            Found{" "}
            <span className="font-medium text-primary">
              {state.results.length}
            </span>{" "}
            raw web results for{" "}
            <span className="font-label-code text-on-surface">
              &ldquo;{state.topic}&rdquo;
            </span>
          </span>
        </div>
      )}

      <div className="w-full">
        {state.status === "idle" && <EmptyState onQuickQuery={runQuickQuery} />}
        {state.status === "loading" && <LoadingState />}
        {state.status === "error" && (
          <ErrorState
            message={state.message}
            onRetry={() => search(state.topic, searchResultlimit)}
          />
        )}

        {state.status === "ready" && state.results.length === 0 && (
          <EmptyState
            title="No results found"
            body={`Nothing came back for “${state.topic}”. Try different keywords or a more specific vulnerability name.`}
            onQuickQuery={runQuickQuery}
          />
        )}

        {state.status === "ready" && state.results.length > 0 && (
          <div className="flex flex-col gap-space-sm">
            {state.results.map((r) => {
              const entry = added[r.link];
              return (
                <ResultCard
                  key={r.link}
                  result={r}
                  status={entry?.status ?? "idle"}
                  error={entry?.error}
                  onAdd={() => addToQueue(r)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
