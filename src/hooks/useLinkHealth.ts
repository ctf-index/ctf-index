"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchAdminWalkthroughs, recheckLink, updateWalkthrough } from "@/lib/api/admin";
import type { AdminWalkthrough } from "@/lib/schemas/admin";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminWalkthrough[] };

export type BulkSummary = { checked: number; alive: number; dead: number; failed: number };
export type RecheckStatus = "alive" | "dead" | "unknown";

const CONCURRENCY = 3;

/** Published walkthroughs with their link status, plus single and bulk rechecks. */
export function useLinkHealth() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [checking, setChecking] = useState<ReadonlySet<string>>(new Set());
  const [bulk, setBulk] = useState<{ done: number; total: number } | null>(null);
  const itemsRef = useRef<AdminWalkthrough[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchAdminWalkthroughs("verified", controller.signal)
      .then((items) => {
        itemsRef.current = items;
        setState({ status: "ready", items });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const setBusy = useCallback((id: string, busy: boolean) => {
    setChecking((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const patchLocal = useCallback((id: string, patch: Partial<AdminWalkthrough>) => {
    setState((s) => {
      if (s.status !== "ready") return s;
      const items = s.items.map((w) => (w.id === id ? { ...w, ...patch } : w));
      itemsRef.current = items;
      return { status: "ready", items };
    });
  }, []);

  /** Rechecks one link and updates its row. Throws if the check itself fails. */
  const recheck = useCallback(
    async (id: string): Promise<"alive" | "dead"> => {
      setBusy(id, true);
      try {
        const r = await recheckLink(id);
        const stamp = r.last_checked ?? new Date().toISOString();
        // r.last_checked is the API response's field name; last_checked_at is the real data field.
        patchLocal(id, { link_status: r.link_status, last_checked_at: stamp });
        return r.link_status;
      } finally {
        setBusy(id, false);
      }
    },
    [patchLocal, setBusy],
  );

  /**
   * Replaces a walkthrough's link (PATCH), then immediately rechecks the new URL.
   * Throws only if saving the link itself fails; a failed recheck afterwards
   * resolves to "unknown" instead, since the link was still saved successfully.
   */
  const updateLink = useCallback(
    async (id: string, link: string): Promise<RecheckStatus> => {
      setBusy(id, true);
      try {
        // status: "verified" re-triggers archiving for the new URL (see PATCH route).
        await updateWalkthrough(id, { link, status: "verified" });
        patchLocal(id, { link });
      } finally {
        setBusy(id, false);
      }
      try {
        return await recheck(id);
      } catch {
        return "unknown";
      }
    },
    [patchLocal, recheck, setBusy],
  );

  /** Manual override for a false "dead" reading — sets link_status without re-checking. */
  const markAlive = useCallback(
    async (id: string) => {
      setBusy(id, true);
      try {
        const patch = { link_status: "alive" } as unknown as Parameters<typeof updateWalkthrough>[1];
        await updateWalkthrough(id, patch);
        patchLocal(id, { link_status: "alive" });
      } finally {
        setBusy(id, false);
      }
    },
    [patchLocal, setBusy],
  );

  /** Rechecks every link, a few at a time. Failed checks are counted, not thrown. */
  const recheckAll = useCallback(async (): Promise<BulkSummary> => {
    const ids = itemsRef.current.map((w) => w.id);
    const summary: BulkSummary = { checked: 0, alive: 0, dead: 0, failed: 0 };
    let next = 0;
    let done = 0;
    setBulk({ done: 0, total: ids.length });

    const worker = async () => {
      while (next < ids.length) {
        const id = ids[next++];
        try {
          const result = await recheck(id);
          summary.checked++;
          summary[result]++;
        } catch {
          summary.failed++;
        }
        setBulk({ done: ++done, total: ids.length });
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, ids.length) }, worker));
    setBulk(null);
    return summary;
  }, [recheck]);

  return { state, retry, checking, bulk, recheck, recheckAll, updateLink, markAlive };
}
