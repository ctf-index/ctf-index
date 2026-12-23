"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AddCircleIcon, AddIcon, ErrorIcon, FilterListIcon, SearchIcon, Spinner } from "../../icons";
import { Toast, type ToastState } from "../Toast";
import { CategoryRow } from "./CategoryRow";
import { useCategoryAdmin } from "@/hooks/useCategoryAdmin";
import { categoryNameSchema } from "@/lib/schemas/admin";

export function CategoriesView() {
  const { state, retry, add, rename, remove } = useCategoryAdmin();
  const [name, setName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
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
  const visible = q ? items.filter((c) => c.name.toLowerCase().includes(q)) : items;

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    if (adding) return;
    const parsed = categoryNameSchema.safeParse(name);
    if (!parsed.success) return setAddError(parsed.error.issues[0].message);
    if (items.some((c) => c.name.toLowerCase() === parsed.data.toLowerCase())) {
      return setAddError("A category with that name already exists");
    }
    setAdding(true);
    setAddError(null);
    try {
      await add(parsed.data);
      setName("");
      show({ message: `Added "${parsed.data}"`, kind: "success" });
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Could not add category");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-340 flex-col px-margin py-5 md:p-8">
      <header className="flex flex-col gap-1 pb-4 md:pb-6">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
          Categories
        </h1>
        <p className="font-body-md text-body-md text-outline md:text-on-surface-variant">
          Manage the categories used to tag writeups.
        </p>
      </header>

      <form onSubmit={onAdd} noValidate className="mb-6 rounded-xl md:mb-4 md:mt-2 md:bg-surface-container-low md:p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative w-full flex-1">
            <AddCircleIcon size={18} className="pointer-events-none absolute top-1/2 left-3.5 hidden -translate-y-1/2 text-outline md:block" />
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setAddError(null);
              }}
              maxLength={50}
              aria-label="New category name"
              placeholder="New category name..."
              className="h-11 w-full rounded-lg bg-surface-container-low px-3.5 pr-14 font-body-md text-body-md text-on-surface outline-none placeholder:text-outline focus:bg-surface-container md:bg-surface-container-lowest md:pl-10 md:focus:bg-surface-container-high"
            />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded bg-surface-container-highest px-1.5 py-0.5 font-label-meta text-label-meta text-on-surface-variant md:text-outline">
              ↵
            </span>
          </div>
          <button
            type="submit"
            disabled={adding}
            className="flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-5 font-label-button text-label-button font-medium text-on-primary transition-colors hover:opacity-90 disabled:opacity-60 sm:w-auto md:bg-primary-container md:text-on-primary-container"
          >
            {adding ? <Spinner width={16} height={16} /> : <AddIcon size={18} />} Add Category
          </button>
        </div>
        {addError && <p className="mt-2 font-body-sm text-body-sm text-error">{addError}</p>}
      </form>

      {state.status === "ready" && (
        <>
          <div className="mb-3 flex flex-col gap-2 md:mb-0 md:flex-row md:items-center md:justify-between md:gap-4 md:rounded-t-xl md:bg-surface-container-lowest md:px-4 md:py-3">
            <div className="flex items-center gap-2 px-0.5">
              <FilterListIcon size={18} className="hidden text-outline md:block" />
              <span className="font-label-meta text-label-meta font-medium tracking-wider text-outline uppercase">
                All Writeup Tags
              </span>
            </div>
            <div className="relative md:w-64">
              <SearchIcon size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-outline md:hidden" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter existing tags"
                placeholder="Filter existing tags..."
                className="h-11 w-full rounded-lg bg-surface-container pr-3.5 pl-10 font-body-md text-body-md text-on-surface outline-none placeholder:text-outline focus:bg-surface-container-high md:h-auto md:bg-surface-container-low md:px-3 md:py-1.5 md:font-label-code md:text-label-code"
              />
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="rounded-xl bg-surface-container-low py-16 text-center font-body-md text-body-md text-on-surface-variant md:rounded-t-none">
              {items.length === 0 ? "No categories yet. Add the first one above." : "No categories match that filter."}
            </p>
          ) : (
            <section className="flex flex-col gap-1 overflow-hidden md:gap-0 md:rounded-b-xl md:bg-surface-container-low">
              {visible.map((c) => (
                <CategoryRow
                  key={c.id}
                  category={c}
                  onRename={(next) => rename(c.id, next)}
                  onDelete={() => remove(c.id)}
                  onDone={(message) => show({ message, kind: "success" })}
                  onError={(message) => show({ message, kind: "error" })}
                />
              ))}
            </section>
          )}
        </>
      )}

      {state.status === "loading" && (
        <div className="flex items-center justify-center gap-3 py-24 text-on-surface-variant">
          <Spinner width={24} height={24} /> <span className="font-body-md text-body-md">Loading categories...</span>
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

      <Toast toast={toast} />
    </div>
  );
}
