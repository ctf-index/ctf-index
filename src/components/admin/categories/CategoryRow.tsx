"use client";

import { useState } from "react";
import { CheckIcon, DeleteForeverIcon, DeleteIcon, EditIcon, Spinner, WarningIcon } from "../../icons";
import { categoryNameSchema, type AdminCategory } from "@/lib/schemas/admin";

type Props = {
  category: AdminCategory;
  onRename: (name: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onError: (message: string) => void;
  onDone: (message: string) => void;
};

const writeups = (n: number) => `${n} writeup${n === 1 ? "" : "s"}`;

export function CategoryRow({ category: c, onRename, onDelete, onError, onDone }: Props) {
  const [mode, setMode] = useState<"idle" | "editing" | "confirming">("idle");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(c.name);
  const [fieldError, setFieldError] = useState<string | null>(null);

  async function save() {
    const parsed = categoryNameSchema.safeParse(draft);
    if (!parsed.success) return setFieldError(parsed.error.issues[0].message);
    if (parsed.data === c.name) return setMode("idle");
    setBusy(true);
    setFieldError(null);
    try {
      await onRename(parsed.data);
      setMode("idle");
      onDone("Category renamed");
    } catch (e) {
      setFieldError(e instanceof Error ? e.message : "Could not rename category");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await onDelete();
      onDone("Category deleted");
    } catch (e) {
      onError(e instanceof Error ? e.message : "Could not delete category");
      setBusy(false);
      setMode("idle");
    }
  }

  const base = "flex flex-col justify-between gap-2 rounded-lg px-4 py-3.5 md:flex-row md:items-center md:gap-4 md:rounded-none md:px-5";

  if (mode === "editing") {
    return (
      <div className={`${base} bg-surface-container-high shadow-sm`}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={`rename-${c.id}`} className="font-label-meta text-label-meta font-medium tracking-wide text-primary uppercase md:hidden">
            Renaming Tag
          </label>
          <div className="flex flex-col gap-2 md:max-w-md md:flex-row md:items-center md:gap-3">
            <input
              id={`rename-${c.id}`}
              autoFocus
              value={draft}
              maxLength={50}
              onChange={(e) => {
                setDraft(e.target.value);
                setFieldError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") void save();
                if (e.key === "Escape") setMode("idle");
              }}
              className="h-10 w-full rounded-lg bg-surface-container px-3 font-headline-sm text-headline-sm text-on-surface outline-none focus:bg-surface-container-lowest md:h-auto md:bg-surface-container-lowest md:py-1.5 md:font-body-md md:text-body-md md:font-medium"
            />
            <span className="font-body-sm text-body-sm whitespace-nowrap text-outline md:font-label-meta md:text-label-meta">
              Used in {writeups(c.writeupCount)}
            </span>
          </div>
          {fieldError && <p className="font-body-sm text-body-sm text-error">{fieldError}</p>}
        </div>
        <div className="flex items-center gap-2 pt-1 md:pt-0">
          <button
            type="button"
            disabled={busy}
            onClick={() => void save()}
            className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-3 font-label-button text-label-button font-medium text-on-primary hover:opacity-90 disabled:opacity-60 md:h-auto md:flex-none md:rounded md:bg-primary-container md:py-1.5 md:text-on-primary-container"
          >
            {busy ? <Spinner width={14} height={14} /> : <CheckIcon width={16} height={16} />} Save
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setMode("idle");
              setDraft(c.name);
              setFieldError(null);
            }}
            className="h-9 rounded-lg bg-surface-container px-4 font-label-button text-label-button text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface md:h-auto md:rounded md:py-1.5"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (mode === "confirming") {
    return (
      <div className={`${base} bg-error-container/20 shadow-sm`}>
        <div className="flex min-w-0 flex-col gap-1 md:flex-row md:items-center md:gap-4">
          <h2 className="truncate font-headline-sm text-headline-sm font-semibold text-error md:font-body-md md:text-body-md md:font-medium md:text-on-surface">
            {c.name}
          </h2>
          <p className="flex items-start gap-1.5 font-body-sm text-body-sm leading-snug font-medium text-error">
            <WarningIcon size={16} className="mt-0.5 shrink-0" />
            {c.writeupCount > 0
              ? `This will remove the tag from ${writeups(c.writeupCount)} — delete anyway?`
              : "This category isn't used anywhere — delete it?"}
          </p>
        </div>
        <div className="flex items-center gap-2 pt-1 md:pt-0">
          <button
            type="button"
            disabled={busy}
            onClick={() => void confirmDelete()}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-error px-3 font-label-button text-label-button font-medium text-on-error hover:opacity-90 disabled:opacity-60 md:h-auto md:flex-none md:rounded md:py-1.5"
          >
            {busy ? <Spinner width={14} height={14} /> : <DeleteForeverIcon size={16} />} Confirm Delete
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setMode("idle")}
            className="h-9 rounded-lg bg-surface-container px-4 font-label-button text-label-button text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface md:h-auto md:rounded md:bg-surface-container-highest md:py-1.5 md:text-on-surface"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${base} flex-row! items-center bg-surface-container transition-colors md:bg-surface-container-low md:hover:bg-surface-container`}>
      <div className="flex min-w-0 flex-col pr-3 md:flex-row md:items-baseline md:gap-3 md:pr-0">
        <h2 className="truncate font-headline-sm text-headline-sm font-semibold text-on-surface md:font-body-md md:text-body-md md:font-medium">
          {c.name}
        </h2>
        <span className="mt-0.5 font-body-sm text-body-sm text-outline md:mt-0 md:font-label-meta md:text-label-meta">
          Used in {writeups(c.writeupCount)}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label={`Rename ${c.name}`}
          title="Rename Category"
          onClick={() => {
            setDraft(c.name);
            setMode("editing");
          }}
          className="flex size-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface md:size-auto md:rounded md:p-1.5"
        >
          <EditIcon size={18} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${c.name}`}
          title="Delete Category"
          onClick={() => setMode("confirming")}
          className="flex size-9 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container-high hover:text-error md:size-auto md:rounded md:p-1.5 md:text-on-surface-variant"
        >
          <DeleteIcon size={18} />
        </button>
      </div>
    </div>
  );
}
