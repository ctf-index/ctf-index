"use client";

import { useEffect, useRef, useState } from "react";
import { ErrorIcon, SearchIcon, Spinner } from "../../icons";
import { Toast, type ToastState } from "../Toast";
import { PublishedRow } from "./PublishedRow";
import { usePublishedWalkthroughs } from "@/hooks/usePublishedWalkthroughs";

export function PublishedView() {
  const { state, retry, remove } = usePublishedWalkthroughs();
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function show(next: NonNullable<ToastState>) {
    if (timer.current) clearTimeout(timer.current);
    setToast(next);
    timer.current = setTimeout(() => setToast(null), 3000);
  }

  const items = state.status === "ready" ? state.items : [];
  const q = query.trim().toLowerCase();
  const filtered = q ? items.filter((w) => w.title.toLowerCase().includes(q)) : items;

  return (
    <div className="mx-auto flex w-full max-w-340 flex-col gap-5 px-margin py-5 md:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
          Published
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant md:font-body-md md:text-body-md">
          Writeups currently live on the public site.
        </p>
      </header>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="relative w-full sm:max-w-md">
          <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-outline" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter published writeups by title..."
            aria-label="Filter published writeups by title"
            className="h-10 w-full rounded-lg bg-surface-container-low pr-3 pl-9 font-body-sm text-body-sm text-on-surface outline-none placeholder:text-outline focus:ring-1 focus:ring-primary"
          />
        </div>
        {state.status === "ready" && (
          <div className="text-right font-label-meta text-label-meta text-on-surface-variant uppercase">
            {q ? `${filtered.length} of ${items.length}` : items.length} published
          </div>
        )}
      </div>

      {state.status === "loading" && (
        <div className="flex items-center justify-center gap-3 py-24 text-on-surface-variant">
          <Spinner width={24} height={24} /> <span className="font-body-md text-body-md">Loading published writeups...</span>
        </div>
      )}

      {state.status === "error" && (
        <div className="py-24 text-center">
          <ErrorIcon size={32} className="mx-auto text-error" />
          <p className="mt-3 font-body-md text-body-md text-on-surface">{state.message}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 rounded-lg bg-surface-container-high px-4 py-2 font-label-meta text-label-meta text-on-surface hover:bg-surface-container-highest"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && filtered.length === 0 && (
        <p className="py-24 text-center font-body-md text-body-md text-on-surface-variant">
          {items.length === 0 ? "Nothing is published yet." : "No published writeups match that title."}
        </p>
      )}

      {state.status === "ready" && filtered.length > 0 && (
        <section className="flex flex-col gap-3 lg:gap-2">
          {filtered.map((w) => (
            <PublishedRow
              key={w.id}
              walkthrough={w}
              onUnpublished={(x) => {
                remove(x.id);
                show({ message: "Moved back to the review queue", kind: "success" });
              }}
              onError={(message) => show({ message, kind: "error" })}
            />
          ))}
        </section>
      )}

      <Toast toast={toast} />
    </div>
  );
}
