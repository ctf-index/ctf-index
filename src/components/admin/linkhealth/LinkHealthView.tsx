"use client";

import { useEffect, useRef, useState } from "react";
import { ErrorIcon, Spinner, SyncIcon } from "../../icons";
import { Toast, type ToastState } from "../Toast";
import { LinkRow } from "./LinkRow";
import { useLinkHealth, type RecheckStatus } from "@/hooks/useLinkHealth";

type Filter = "all" | "dead";

export function LinkHealthView() {
  const { state, retry, checking, bulk, recheck, recheckAll, updateLink, markAlive } = useLinkHealth();
  const [filter, setFilter] = useState<Filter>("all");
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function show(next: NonNullable<ToastState>) {
    if (timer.current) clearTimeout(timer.current);
    setToast(next);
    timer.current = setTimeout(() => setToast(null), 3000);
  }

  const items = state.status === "ready" ? state.items : [];
  const deadCount = items.filter((w) => w.link_status === "dead").length;
  const visible = filter === "dead" ? items.filter((w) => w.link_status === "dead") : items;

  async function onRecheck(id: string) {
    try {
      const result = await recheck(id);
      show({ message: result === "alive" ? "Link is alive" : "Link is dead", kind: "success" });
    } catch (e) {
      show({ message: e instanceof Error ? e.message : "Link check failed", kind: "error" });
    }
  }

  // Throws only on a save failure (surfaced inline in the row); a failed recheck
  // afterwards doesn't throw, it resolves to "unknown" and is reported via toast.
  async function onSaveLink(id: string, link: string): Promise<RecheckStatus> {
    const result = await updateLink(id, link);
    if (result === "alive") show({ message: "Link updated — it's alive", kind: "success" });
    else if (result === "dead") show({ message: "Link updated, but it's still unreachable", kind: "error" });
    else show({ message: "Link saved. Automatic check failed — try Recheck.", kind: "error" });
    return result;
  }

  async function onMarkAlive(id: string) {
    try {
      await markAlive(id);
      show({ message: "Marked alive", kind: "success" });
    } catch (e) {
      show({ message: e instanceof Error ? e.message : "Could not update status", kind: "error" });
    }
  }

  async function onRecheckAll() {
    const s = await recheckAll();
    if (s.failed > 0) {
      show({ message: `${s.failed} of ${s.checked + s.failed} checks failed (${s.alive} alive, ${s.dead} dead)`, kind: "error" });
    } else {
      show({ message: `All ${s.checked} links verified (${s.alive} alive, ${s.dead} dead)`, kind: "success" });
    }
  }

  const tab = (value: Filter, text: string, count: number, tone: string) => (
    <button
      type="button"
      onClick={() => setFilter(value)}
      aria-pressed={filter === value}
      className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 font-label-button text-label-button transition-colors md:rounded ${
        filter === value
          ? "bg-surface-container-high font-medium text-on-surface md:text-primary"
          : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
      }`}
    >
      {text}
      <span className={`rounded bg-surface-container-highest px-1.5 font-label-meta text-label-meta font-semibold ${tone}`}>
        {count}
      </span>
    </button>
  );

  return (
    <div className="mx-auto flex w-full max-w-340 flex-col gap-4 px-margin py-5 md:gap-6 md:p-8">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
            Link Health
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant md:font-body-md md:text-body-md">
            Monitor whether published writeup links are still reachable.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onRecheckAll()}
          disabled={state.status !== "ready" || items.length === 0 || bulk !== null}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-surface-container-low px-4 py-2.5 font-label-button text-label-button text-on-surface transition-all hover:bg-surface-container active:scale-[0.985] disabled:opacity-60 md:w-auto md:rounded md:bg-surface-container-high md:px-3.5 md:py-2 md:hover:bg-surface-container-highest"
        >
          <SyncIcon size={18} className={`text-primary ${bulk ? "animate-spin" : ""}`} />
          {bulk ? `Verifying ${bulk.done}/${bulk.total}...` : "Recheck All"}
        </button>
      </header>

      {state.status === "ready" && (
        <div className="flex items-center gap-2">
          {tab("all", "All", items.length, "text-primary md:text-on-surface")}
          {tab("dead", "Dead only", deadCount, "text-error")}
        </div>
      )}

      {state.status === "loading" && (
        <div className="flex items-center justify-center gap-3 py-24 text-on-surface-variant">
          <Spinner height={24} width={24} /> <span className="font-body-md text-body-md">Loading links...</span>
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

      {state.status === "ready" && visible.length === 0 && (
        <p className="py-24 text-center font-body-md text-body-md text-on-surface-variant">
          {items.length === 0 ? "No published writeups to check yet." : "No dead links right now."}
        </p>
      )}

      {state.status === "ready" && visible.length > 0 && (
        <section className="flex flex-col gap-3 md:gap-2">
          {visible.map((w) => (
            <LinkRow
              key={w.id}
              walkthrough={w}
              busy={checking.has(w.id)}
              onRecheck={() => void onRecheck(w.id)}
              onSaveLink={(link) => onSaveLink(w.id, link)}
              onMarkAlive={() => void onMarkAlive(w.id)}
            />
          ))}
        </section>
      )}

      <Toast toast={toast} />
    </div>
  );
}
