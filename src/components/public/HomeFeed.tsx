"use client";

import { useCallback, useEffect, useState } from "react";
import { Spinner } from "../icons";
import { fetchPublicWalkthroughs } from "@/lib/api/walkthroughs";
import type { PublicWalkthrough } from "@/lib/schemas/walkthrough";
import { WalkthroughCard } from "./WalkthroughCard";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: PublicWalkthrough[] };

export function HomeFeed() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });

    fetchPublicWalkthroughs({ signal: controller.signal })
      .then((data) => setState({ status: "ready", items: data.walkthroughs }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong" });
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return (
    <section className="mx-auto w-full max-w-4xl px-margin pt-space-md pb-space-lg md:px-margin lg:px-margin-lg md:pt-14 md:pb-24">
      <div className="mb-space-md flex items-center justify-between md:mb-6 md:items-baseline">
        <h2 className="font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface md:font-headline-md md:text-headline-md md:font-medium">
          Recently Published
        </h2>
        {state.status === "ready" && (
          <span className="font-label-meta text-label-meta text-outline md:hidden">
            {state.items.length} {state.items.length === 1 ? "GUIDE" : "GUIDES"}
          </span>
        )}
      </div>

      {state.status === "loading" && (
        <div className="flex items-center justify-center gap-space-sm py-space-xl text-on-surface-variant">
          <Spinner />
          <span className="font-body-md text-body-md">Loading...</span>
        </div>
      )}

      {state.status === "error" && (
        <div className="flex flex-col items-center gap-space-md rounded-xl bg-surface-container-low px-space-md py-space-xl text-center">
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
        <div className="rounded-xl bg-surface-container-low px-space-md py-space-xl text-center">
          <p className="font-body-sm text-body-sm text-on-surface-variant">No walkthroughs published yet.</p>
        </div>
      )}

      {state.status === "ready" && state.items.length > 0 && (
        <div className="flex flex-col gap-space-md">
          {state.items.map((w) => (
            <WalkthroughCard key={w.id} walkthrough={w} />
          ))}
        </div>
      )}
    </section>
  );
}
