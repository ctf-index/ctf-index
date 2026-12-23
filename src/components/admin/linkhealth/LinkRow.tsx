"use client";

import { useState } from "react";
import { CheckIcon, EditIcon, OpenInNewIcon, Spinner, SyncIcon, VerifiedIcon } from "../../icons";
import type { RecheckStatus } from "@/hooks/useLinkHealth";
import { checkedAt, type AdminWalkthrough } from "@/lib/schemas/admin";
import { timeAgo } from "@/lib/time";

function isHttp(url: string) {
  try {
    const p = new URL(url).protocol;
    return p === "http:" || p === "https:";
  } catch {
    return false;
  }
}

type Props = {
  walkthrough: AdminWalkthrough;
  busy: boolean;
  onRecheck: () => void;
  onSaveLink: (newLink: string) => Promise<RecheckStatus>;
  onMarkAlive: () => void;
};

export function LinkRow({ walkthrough: w, busy, onRecheck, onSaveLink, onMarkAlive }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(w.link);
  const [error, setError] = useState<string | null>(null);

  const dead = w.link_status === "dead";
  const unchecked = !w.link_status;
  const stamp = checkedAt(w);

  const dot = dead ? "bg-error" : unchecked ? "bg-outline" : "bg-primary-container";
  const label = dead ? "Dead" : unchecked ? "Unchecked" : "Alive";
  const labelColor = dead ? "text-error" : unchecked ? "text-outline" : "text-primary";

  function startEdit() {
    setDraft(w.link);
    setError(null);
    setEditing(true);
  }

  async function save() {
    const next = draft.trim();
    try {
      const u = new URL(next);
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        setError("Link must start with http:// or https://");
        return;
      }
    } catch {
      setError("Enter a valid URL");
      return;
    }
    setError(null);
    try {
      await onSaveLink(next); // throws only if saving the link itself failed
      setEditing(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the link");
    }
  }

  if (editing) {
    return (
      <article className="flex flex-col gap-3 rounded-xl bg-surface-container-high p-4 shadow-sm md:rounded">
        <span className="font-label-meta text-label-meta font-medium tracking-wide text-primary uppercase">
          Editing Link
        </span>
        <h2 className="font-headline-sm text-headline-sm leading-snug text-on-surface line-clamp-2">{w.title}</h2>
        <input
          autoFocus
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") void save();
            if (e.key === "Escape") setEditing(false);
          }}
          disabled={busy}
          className="w-full rounded-lg bg-surface-container px-3 py-2 font-label-code text-label-code text-on-surface outline-none focus:ring-1 focus:ring-primary disabled:opacity-60"
        />
        {error && <p className="font-body-sm text-body-sm text-error">{error}</p>}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void save()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 font-label-button text-label-button font-medium text-on-primary hover:opacity-90 disabled:opacity-60 md:flex-none md:rounded"
          >
            {busy ? <Spinner width={14} height={14} /> : <CheckIcon size={16} />} Save &amp; Recheck
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setEditing(false)}
            className="rounded-lg bg-surface-container px-4 py-2 font-label-button text-label-button text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface md:rounded"
          >
            Cancel
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-low p-4 transition-colors hover:bg-surface-container md:flex-row md:items-center md:gap-4 md:rounded">
      <div className="flex min-w-0 flex-col md:pr-2">
        <h2 className="font-headline-sm text-headline-sm leading-snug text-on-surface line-clamp-2 md:truncate md:font-medium">
          {w.title}
        </h2>

        {isHttp(w.link) ? (
          <a
            href={w.link}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in a new tab to preview"
            className="inline-flex max-w-full items-center gap-1 font-label-code text-[11px] text-primary hover:underline md:text-label-code md:text-on-surface-variant md:hover:text-primary"
          >
            <span className="truncate">{w.link}</span>
            <OpenInNewIcon size={12} className="shrink-0" />
          </a>
        ) : (
          <span className="mt-1.5 font-label-code text-label-code break-all text-on-surface-variant md:mt-0.5 md:truncate">
            {w.link}
          </span>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-surface-container/30 px-2.5 py-1.5 md:mt-2.5 md:bg-transparent md:p-0">
          <span className="flex items-center gap-1.5">
            <span className={`size-2 shrink-0 rounded-full ${dot}`} />
            <span className={`font-label-meta text-label-meta font-semibold tracking-wide uppercase ${labelColor}`}>
              {label}
            </span>
          </span>
          <span className="text-[10px] text-outline">•</span>
          <span className="font-label-meta text-label-meta text-outline-variant md:text-on-surface-variant">
            {stamp ? `Last checked: ${timeAgo(stamp)}` : "Never checked"}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={startEdit}
          disabled={busy}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-2 font-label-button text-label-button text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-on-surface active:scale-[0.985] disabled:opacity-70 md:rounded md:px-2.5 md:py-1.5"
        >
          <EditIcon size={15} /> Edit Link
        </button>

        {dead && (
          <button
            type="button"
            onClick={onMarkAlive}
            disabled={busy}
            title="Overrides the status without re-checking — use only once you've confirmed the link works"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-2 font-label-button text-label-button text-primary transition-all hover:bg-surface-container-high active:scale-[0.985] disabled:opacity-70 md:rounded md:px-2.5 md:py-1.5"
          >
            <VerifiedIcon size={15} /> Mark Alive
          </button>
        )}

        <button
          type="button"
          onClick={onRecheck}
          disabled={busy}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-2 font-label-button text-label-button text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-on-surface active:scale-[0.985] disabled:opacity-70 md:rounded md:px-2.5 md:py-1.5"
        >
          <SyncIcon size={15} className={`text-primary ${busy ? "animate-spin" : ""}`} />
          {busy ? "Working..." : "Recheck"}
        </button>
      </div>
    </article>
  );
}
