"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchReports, setReportResolved } from "@/lib/api/admin";
import type { AdminReport } from "@/lib/schemas/admin";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminReport[] };

export function useReports(filter: "open" | "resolved") {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchReports(filter, controller.signal)
      .then((items) => setState({ status: "ready", items }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });
    return () => controller.abort();
  }, [filter, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  /** Marks resolved/reopened and removes it from the currently viewed tab. */
  const setResolved = useCallback(
    async (id: string, resolved: boolean) => {
      await setReportResolved(id, resolved);
      setState((s) => (s.status === "ready" ? { status: "ready", items: s.items.filter((r) => r.id !== id) } : s));
    },
    [],
  );

  return { state, retry, setResolved };
}
