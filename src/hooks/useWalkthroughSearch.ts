"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPublicWalkthroughs, type SortOrder } from "@/lib/api/walkthroughs";
import type { Difficulty, PublicWalkthrough } from "@/lib/schemas/walkthrough";
import { useDebouncedValue } from "./useDebouncedValue";

export type SearchFilters = {
  q: string;
  difficulties: Difficulty[];
  categories: string[];
  sort: SortOrder;
};

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: PublicWalkthrough[]; total: number | null; nextCursor: string | null };

/**
 * Fetches page 1 whenever the (debounced) filters change, and exposes loadMore()
 * for cursor-based infinite scroll.
 */
export function useWalkthroughSearch(filters: SearchFilters) {
  const q = useDebouncedValue(filters.q.trim(), 350);
  const diffKey = filters.difficulties.join(",");
  const catKey = filters.categories.join(",");
  const { sort } = filters;

  const [state, setState] = useState<State>({ status: "loading" });
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Guards against responses from an older set of filters
  const generation = useRef(0);
  const paramsRef = useRef({ q, difficulties: [] as Difficulty[], categories: [] as string[], sort });

  useEffect(() => {
    const difficulties = (diffKey ? diffKey.split(",") : []) as Difficulty[];
    const categories = catKey ? catKey.split(",") : [];
    paramsRef.current = { q, difficulties, categories, sort };

    const controller = new AbortController();
    const gen = ++generation.current;

    setState({ status: "loading" });
    setLoadingMore(false);
    setLoadMoreFailed(false);

    fetchPublicWalkthroughs({ ...paramsRef.current, signal: controller.signal })
      .then((data) =>
        setState({
          status: "ready",
          items: data.walkthroughs,
          total: data.total ?? null,
          nextCursor: data.nextCursor ?? null,
        }),
      )
      .catch((err: unknown) => {
        if (controller.signal.aborted || gen !== generation.current) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });

    return () => controller.abort();
  }, [q, diffKey, catKey, sort, attempt]);

  const loadMore = useCallback(async () => {
    if (state.status !== "ready" || !state.nextCursor || loadingMore || loadMoreFailed) return;

    const gen = generation.current;
    setLoadingMore(true);
    try {
      const data = await fetchPublicWalkthroughs({ ...paramsRef.current, cursor: state.nextCursor });
      if (gen !== generation.current) return;
      setState((prev) =>
        prev.status === "ready"
          ? {
              ...prev,
              items: [...prev.items, ...data.walkthroughs.filter((n) => !prev.items.some((i) => i.id === n.id))],
              nextCursor: data.nextCursor ?? null,
            }
          : prev,
      );
    } catch {
      if (gen === generation.current) setLoadMoreFailed(true);
    } finally {
      if (gen === generation.current) setLoadingMore(false);
    }
  }, [state, loadingMore, loadMoreFailed]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const retryLoadMore = useCallback(() => setLoadMoreFailed(false), []);

  return { state, loadingMore, loadMoreFailed, loadMore, retry, retryLoadMore };
}
