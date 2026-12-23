"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createCategory,
  deleteCategory,
  fetchCategoriesWithCounts,
  renameCategory,
} from "@/lib/api/categories";
import type { AdminCategory } from "@/lib/schemas/admin";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminCategory[] };

const byName = (a: AdminCategory, b: AdminCategory) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" });

export function useCategoryAdmin() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchCategoriesWithCounts(controller.signal)
      .then((items) => setState({ status: "ready", items: [...items].sort(byName) }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const update = useCallback((fn: (items: AdminCategory[]) => AdminCategory[]) => {
    setState((s) => (s.status === "ready" ? { status: "ready", items: fn(s.items).sort(byName) } : s));
  }, []);

  /** Creates a category. Throws if the name is already taken. */
  const add = useCallback(
    async (name: string) => {
      const created = await createCategory(name);
      if (!created) throw new Error("A category with that name already exists");
      update((items) => [...items, { id: created.id, name: created.name, writeupCount: 0 }]);
    },
    [update],
  );

  const rename = useCallback(
    async (id: string, name: string) => {
      const saved = await renameCategory(id, name);
      update((items) => items.map((c) => (c.id === id ? { ...c, name: saved.name } : c)));
    },
    [update],
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteCategory(id);
      update((items) => items.filter((c) => c.id !== id));
    },
    [update],
  );

  return { state, retry, add, rename, remove };
}
