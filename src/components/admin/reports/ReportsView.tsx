"use client";

import { useState } from "react";
import { ErrorIcon, Spinner } from "../../icons";
import { ReportRow } from "./ReportRow";
import { useReports } from "@/hooks/useReports";

type Filter = "open" | "resolved";

export function ReportsView() {
  const [filter, setFilter] = useState<Filter>("open");
  const { state, retry, setResolved } = useReports(filter);

  return (
    <div className="mx-auto flex w-full max-w-240 flex-col gap-4 px-margin py-5 md:gap-6 md:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
          Reports
        </h1>
        <p className="font-body-sm text-body-sm text-on-surface-variant md:font-body-md md:text-body-md">
          Problems visitors have flagged on published writeups.
        </p>
      </header>

      <div className="flex gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-1 w-fit">
        {(["open", "resolved"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-md px-4 py-1.5 font-label-button text-label-button capitalize transition-colors ${
              filter === f ? "bg-primary-container text-on-primary-fixed" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {state.status === "loading" && (
        <div className="flex items-center justify-center gap-3 py-24 text-on-surface-variant">
          <Spinner height={24} width={24} /> <span className="font-body-md text-body-md">Loading reports...</span>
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

      {state.status === "ready" && state.items.length === 0 && (
        <p className="py-24 text-center font-body-md text-body-md text-on-surface-variant">
          {filter === "open" ? "No open reports right now." : "No resolved reports yet."}
        </p>
      )}

      {state.status === "ready" && state.items.length > 0 && (
        <section className="flex flex-col gap-3">
          {state.items.map((r) => (
            <ReportRow
              key={r.id}
              report={r}
              resolved={filter === "resolved"}
              onToggle={() => setResolved(r.id, filter !== "resolved")}
            />
          ))}
        </section>
      )}
    </div>
  );
}
