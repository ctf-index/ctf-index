"use client";

import { useEffect, useState } from "react";
import { fetchCategories } from "@/lib/api/categories";
import type { CategoryOption } from "@/lib/schemas/walkthrough";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; items: CategoryOption[] };

export function useCategories(): State {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then((items) => setState({ status: "ready", items }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error" });
      });
    return () => controller.abort();
  }, []);

  return state;
}
