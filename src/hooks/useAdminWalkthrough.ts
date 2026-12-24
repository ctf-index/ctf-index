"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchAdminWalkthrough, NotFoundError } from "@/lib/api/admin";
import type { AdminWalkthrough } from "@/lib/schemas/admin";

type State =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "ready"; walkthrough: AdminWalkthrough };

export function useAdminWalkthrough(id: string) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchAdminWalkthrough(id, controller.signal)
      .then((walkthrough) => setState({ status: "ready", walkthrough }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof NotFoundError) setState({ status: "not-found" });
        else setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });

    return () => controller.abort();
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { state, retry };
}
