"use client";

import { useState } from "react";
import { AddIcon, CloseIcon, Spinner } from "../../icons";
import type { CategoryOption } from "@/lib/schemas/walkthrough";

type Props = {
  options: CategoryOption[];
  selected: string[];
  onChange: (ids: string[]) => void;
  /** Resolves a typed name to a category (existing or newly created). */
  onResolve: (name: string) => Promise<CategoryOption>;
  error?: string;
};

export function CategoryPicker({ options, selected, onChange, onResolve, error }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const byId = new Map(options.map((o) => [o.id, o]));
  const chips = selected.map((id) => byId.get(id)).filter((c): c is CategoryOption => !!c);
  const query = text.trim().toLowerCase();
  const suggestions = options
    .filter((o) => !selected.includes(o.id) && (query === "" || o.name.toLowerCase().includes(query)))
    .slice(0, 6);

  function toggleAdd(id: string) {
    if (!selected.includes(id)) onChange([...selected, id]);
  }

  async function submit() {
    const name = text.trim();
    if (!name || busy) return;
    setBusy(true);
    setLocalError(null);
    try {
      const cat = await onResolve(name);
      toggleAdd(cat.id);
      setText("");
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Could not add category");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-label-meta text-label-meta text-on-surface-variant uppercase">Categories</span>
        <span className="font-label-meta text-label-meta text-on-surface-variant">{chips.length} Applied</span>
      </div>

      <div className="flex min-h-8 flex-wrap gap-2">
        {chips.length === 0 && <span className="font-body-sm text-body-sm text-on-surface-variant">None yet</span>}
        {chips.map((c) => (
          <span
            key={c.id}
            className="inline-flex items-center gap-1 rounded-full bg-surface-container-high py-1 pr-1 pl-3 font-label-meta text-label-meta text-on-surface"
          >
            {c.name}
            <button
              type="button"
              aria-label={`Remove ${c.name}`}
              onClick={() => onChange(selected.filter((id) => id !== c.id))}
              className="rounded-full p-0.5 text-on-surface-variant hover:text-error"
            >
              <CloseIcon size={14} />
            </button>
          </span>
        ))}
      </div>

      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <AddIcon size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-on-surface-variant" />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 120)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void submit();
                }
              }}
              maxLength={50}
              placeholder="Add category..."
              className="w-full rounded-lg bg-surface-container-low py-2 pr-3 pl-9 font-body-sm text-body-sm text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={busy || !text.trim()}
            className="inline-flex items-center justify-center rounded-lg bg-surface-container-high px-3 text-on-surface hover:bg-surface-container-highest disabled:opacity-50 md:hidden"
            aria-label="Add category"
          >
            {busy ? <Spinner width={16} height={16} /> : <AddIcon size={18} />}
          </button>
        </div>

        {focused && suggestions.length > 0 && (
          <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-lg bg-surface-container-highest py-1 shadow-lg">
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    toggleAdd(s.id);
                    setText("");
                  }}
                  className="w-full px-3 py-2 text-left font-body-sm text-body-sm text-on-surface hover:bg-surface-container-high"
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(localError || error) && <p className="font-body-sm text-body-sm text-error">{localError ?? error}</p>}
    </div>
  );
}
