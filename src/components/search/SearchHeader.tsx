"use client";

import { useEffect, useRef } from "react";
import { CloseIcon, SearchIcon } from "../icons";

export const QUICK_QUERIES = ["Reentrancy", "Access Control", "Oracle Manipulation", "Delegatecall"];

type Props = {
  q: string;
  onChange: (value: string) => void;
};

/** Title, search box and quick queries. Hero on desktop, compact block on mobile. */
export function SearchHeader({ q, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  // "/" focuses the search box, Escape blurs it
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const input = inputRef.current;
      if (!input) return;
      const target = e.target as HTMLElement | null;
      const typing = !!target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable);

      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.focus();
        input.select();
      } else if (e.key === "Escape" && document.activeElement === input) {
        input.blur();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeQuick = QUICK_QUERIES.find((t) => t.toLowerCase() === q.trim().toLowerCase());

  return (
    <section className="w-full lg:bg-surface-container-lowest lg:py-space-xl">
      <div className="mx-auto flex max-w-340 flex-col gap-space-xs px-margin pt-space-md pb-space-sm lg:items-center lg:gap-space-lg lg:px-margin-lg lg:py-0">
        <div className="flex flex-col gap-space-xs lg:max-w-3xl lg:items-center lg:text-center">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-semibold tracking-tight text-on-surface lg:font-display lg:text-display">
            Search Web3 CTF Walkthroughs
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant lg:font-body-lg lg:text-body-lg">
            Curated, searchable, and quality-checked writeups for Solidity vulnerabilities and smart contract security
            challenges.
          </p>
        </div>

        <div className="mt-space-sm flex h-11 w-full items-center rounded-lg bg-surface-container-low px-space-md shadow-sm transition-colors focus-within:bg-surface-container lg:mx-auto lg:mt-0 lg:h-auto lg:max-w-4xl lg:bg-surface-container lg:py-space-sm lg:shadow-md">
          <SearchIcon size={22} className="mr-space-sm shrink-0 text-outline" />
          <input
            ref={inputRef}
            type="text"
            value={q}
            onChange={(e) => onChange(e.target.value)}
            aria-label="Search walkthroughs"
            placeholder="Search by vulnerability..."
            className="w-full border-0 bg-transparent font-body-md text-body-md text-on-surface outline-none placeholder:text-outline focus:ring-0 focus:outline-none"
          />
          {q ? (
            <button
              type="button"
              aria-label="Clear query"
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              className="shrink-0 pl-space-sm text-outline hover:text-on-surface lg:hidden"
            >
              <CloseIcon size={17} />
            </button>
          ) : null}
          <div className="hidden items-center gap-space-xs pl-space-sm lg:flex">
            <kbd className="rounded bg-surface-container-high px-space-xs py-0.5 font-label-meta text-label-meta text-on-surface-variant">
              ESC
            </kbd>
            <kbd className="rounded bg-surface-container-high px-space-xs py-0.5 font-label-meta text-label-meta text-on-surface-variant">
              /
            </kbd>
          </div>
        </div>

        <div className="-mx-margin flex items-center gap-space-xs overflow-x-auto px-margin py-space-xs lg:mx-0 lg:flex-wrap lg:justify-center lg:gap-space-sm lg:overflow-visible lg:px-0 lg:pt-space-xs lg:pb-0">
          <span className="mr-space-xs hidden font-label-meta text-label-meta uppercase tracking-wider text-outline lg:inline">
            Quick Queries:
          </span>
          {QUICK_QUERIES.map((tag) => {
            const active = activeQuick === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(active ? "" : tag)}
                className={`shrink-0 rounded-full px-space-md py-1 font-label-meta text-label-meta transition-all active:scale-95 lg:rounded lg:font-label-code lg:text-label-code ${
                  active
                    ? "bg-primary font-medium text-on-primary lg:bg-surface-container-high lg:text-primary"
                    : "bg-surface-container text-on-surface-variant lg:hover:bg-surface-container-high lg:hover:text-primary"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
