"use client";

import { useEffect, useState } from "react";
import { CloseIcon } from "../icons";
import type { CategoryOption, Difficulty } from "@/lib/schemas/walkthrough";
import { DIFFICULTY_OPTIONS, toggleItem } from "./difficulty";

type CategoriesState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; items: CategoryOption[] };

type Props = {
  open: boolean;
  onClose: () => void;
  categoriesState: CategoriesState;
  appliedCategories: string[];
  appliedDifficulties: Difficulty[];
  onApply: (next: { categories: string[]; difficulties: Difficulty[] }) => void;
};

/** Mobile bottom-sheet filters. Edits a draft; "Apply Filters" commits it. */
export function FilterSheet({
  open,
  onClose,
  categoriesState,
  appliedCategories,
  appliedDifficulties,
  onApply,
}: Props) {
  const [draftCategories, setDraftCategories] = useState(appliedCategories);
  const [draftDifficulties, setDraftDifficulties] = useState(appliedDifficulties);

  // Start from the applied filters each time the sheet opens
  useEffect(() => {
    if (open) {
      setDraftCategories(appliedCategories);
      setDraftDifficulties(appliedDifficulties);
    }
  }, [open, appliedCategories, appliedDifficulties]);

  // Lock page scroll while open; Escape closes
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      aria-hidden={!open}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`fixed inset-0 z-60 bg-surface-container-lowest/80 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter walkthroughs"
        className={`absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col gap-space-md overflow-y-auto rounded-t-xl bg-surface-container-low p-margin transition-transform duration-300 ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="-mt-1 mx-auto h-1 w-12 rounded-full bg-surface-container-highest" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">Filter Walkthroughs</span>
            <span className="inline-block h-2 w-2 rounded-full bg-primary" />
          </div>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="rounded bg-surface-container p-1 text-on-surface-variant hover:text-on-surface"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-space-xs">
          <span className="font-label-meta text-label-meta uppercase tracking-wider text-outline">Difficulty Level</span>
          <div className="grid grid-cols-3 gap-space-xs">
            {DIFFICULTY_OPTIONS.map(({ value, label }) => {
              const selected = draftDifficulties.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setDraftDifficulties(toggleItem(draftDifficulties, value))}
                  className={`rounded-lg py-2 text-center font-label-meta text-label-meta transition-colors ${
                    selected
                      ? "bg-primary-container font-semibold text-on-primary-container"
                      : "bg-surface-container font-medium text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-space-xs">
          <span className="font-label-meta text-label-meta uppercase tracking-wider text-outline">
            Vulnerability Categories
          </span>
          <div className="flex flex-col gap-space-xs">
            {categoriesState.status === "loading" && (
              <span className="font-body-sm text-body-sm text-on-surface-variant">Loading...</span>
            )}
            {categoriesState.status === "error" && (
              <span className="font-body-sm text-body-sm text-on-surface-variant">Couldn&apos;t load categories.</span>
            )}
            {categoriesState.status === "ready" &&
              categoriesState.items.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer select-none items-center justify-between rounded-lg bg-surface-container p-space-xs px-space-sm"
                >
                  <span className="font-body-md text-body-md text-on-surface">{c.name}</span>
                  <input
                    type="checkbox"
                    checked={draftCategories.includes(c.id)}
                    onChange={() => setDraftCategories(toggleItem(draftCategories, c.id))}
                    className="h-4 w-4 rounded accent-primary"
                  />
                </label>
              ))}
          </div>
        </div>

        <div className="flex items-center gap-space-sm pt-space-xs pb-space-sm">
          <button
            type="button"
            onClick={() => {
              setDraftCategories([]);
              setDraftDifficulties([]);
            }}
            className="flex-1 rounded-lg bg-surface-container py-2.5 font-label-button text-label-button text-on-surface-variant transition-colors hover:bg-surface-variant"
          >
            Reset All
          </button>
          <button
            type="button"
            onClick={() => {
              onApply({ categories: draftCategories, difficulties: draftDifficulties });
              onClose();
            }}
            className="flex-1 rounded-lg bg-primary py-2.5 font-label-button text-label-button font-semibold text-on-primary shadow-md transition-all active:opacity-90"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
}
