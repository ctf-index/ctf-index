"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchAdminWalkthroughs } from "@/lib/api/admin";
import type { AdminWalkthrough } from "@/lib/schemas/admin";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminWalkthrough[] };

const when = (w: AdminWalkthrough) => Date.parse(w.updatedAt ?? w.createdAt ?? "") || 0;

export function usePublishedWalkthroughs() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchAdminWalkthroughs("verified", controller.signal)
      .then((items) => setState({ status: "ready", items: [...items].sort((a, b) => when(b) - when(a)) }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const remove = useCallback(
    (id: string) =>
      setState((s) => (s.status === "ready" ? { status: "ready", items: s.items.filter((w) => w.id !== id) } : s)),
    [],
  );
  return { state, retry, remove };
}
