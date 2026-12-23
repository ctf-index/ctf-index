"use client";

import type { CategoryOption, Difficulty } from "@/lib/schemas/walkthrough";
import { DIFFICULTY_OPTIONS, toggleItem } from "./difficulty";

type CategoriesState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; items: CategoryOption[] };

type Props = {
  categoriesState: CategoriesState;
  selectedCategories: string[];
  selectedDifficulties: Difficulty[];
  onCategoriesChange: (ids: string[]) => void;
  onDifficultiesChange: (values: Difficulty[]) => void;
  onClear: () => void;
};

/** Desktop filter sidebar (hidden below lg; mobile uses FilterSheet). */
export function FilterPanel({
  categoriesState,
  selectedCategories,
  selectedDifficulties,
  onCategoriesChange,
  onDifficultiesChange,
  onClear,
}: Props) {
  return (
    <aside className="hidden flex-col gap-space-lg rounded-xl bg-surface-container-lowest p-space-lg shadow-sm lg:col-span-3 lg:flex">
      <div className="flex items-center justify-between">
        <h2 className="font-headline-sm text-headline-sm text-on-surface">Filters</h2>
        <button
          type="button"
          onClick={onClear}
          className="font-label-button text-label-button text-primary transition-colors hover:text-primary-fixed-dim"
        >
          Clear filters
        </button>
      </div>

      <div className="flex flex-col gap-space-sm pt-space-xs">
        <span className="font-label-meta text-label-meta uppercase tracking-wider text-outline">Category</span>
        <div className="mt-1 flex flex-col gap-space-xs">
          {categoriesState.status === "loading" && (
            <span className="font-body-sm text-body-sm text-on-surface-variant">Loading...</span>
          )}
          {categoriesState.status === "error" && (
            <span className="font-body-sm text-body-sm text-on-surface-variant">Couldn&apos;t load categories.</span>
          )}
          {categoriesState.status === "ready" &&
            categoriesState.items.map((c) => (
              <label key={c.id} className="group flex cursor-pointer items-center gap-space-sm py-1">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(c.id)}
                  onChange={() => onCategoriesChange(toggleItem(selectedCategories, c.id))}
                  className="h-4 w-4 cursor-pointer rounded accent-primary"
                />
                <span className="font-body-sm text-body-sm text-on-surface-variant transition-colors group-hover:text-on-surface">
                  {c.name}
                </span>
              </label>
            ))}
        </div>
      </div>

      <div className="flex flex-col gap-space-sm pt-space-xs">
        <span className="font-label-meta text-label-meta uppercase tracking-wider text-outline">Difficulty</span>
        <div className="flex flex-wrap gap-space-xs">
          {DIFFICULTY_OPTIONS.map(({ value, label, dot }) => {
            const selected = selectedDifficulties.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => onDifficultiesChange(toggleItem(selectedDifficulties, value))}
                className={`flex items-center gap-1.5 rounded-lg px-space-md py-1.5 font-label-button text-label-button transition-all ${
                  selected
                    ? "bg-surface-container-highest text-on-surface"
                    : "bg-surface-container text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${dot}`} />
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
