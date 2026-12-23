"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { discoverWalkthroughs } from "@/lib/api/admin";
import type { DiscoverResult } from "@/lib/schemas/admin";

export type DiscoverState =
  | { status: "idle" }
  | { status: "loading"; topic: string }
  | { status: "error"; topic: string; message: string }
  | { status: "ready"; topic: string; results: DiscoverResult[] };

/** Runs a search only when search() is called (each search costs SerpApi credits). */
export function useDiscoverSearch() {
  const [state, setState] = useState<DiscoverState>({ status: "idle" });
  const controllerRef = useRef<AbortController | null>(null);

  const search = useCallback(async (raw: string, limit: number) => {
    const topic = raw.trim();
    controllerRef.current?.abort();

    const totalWanted = limit;

    if (!topic) {
      setState({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ status: "loading", topic });

    try {
      const results = await discoverWalkthroughs(topic, totalWanted, controller.signal);
      if (controller.signal.aborted) return;
      setState({ status: "ready", topic, results });
    } catch (err: unknown) {
      if (controller.signal.aborted) return;
      setState({
        status: "error",
        topic,
        message: err instanceof Error ? err.message : "Something went wrong",
      });
    }
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { state, search };
}
