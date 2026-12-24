"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { deleteWalkthrough } from "../../../../lib/api/walkthroughs";

type Category = { id: string; name: string };

type Walkthrough = {
  id: string;
  title: string;
  description: string;
  link: string;
  link_status: "alive" | "dead";
  difficulty: "beginner" | "intermediate" | "advanced";
  quality_score: number;
  status: "pending" | "verified" | "rejected";
  addedBy: { id: string; username: string };
  createdAt: string;
  categories: { category: Category }[];
};

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: "text-green-400 border-green-700/60 bg-green-900/20",
  intermediate: "text-yellow-400 border-yellow-700/60 bg-yellow-900/20",
  advanced: "text-red-400 border-red-700/60 bg-red-900/20",
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const wks = Math.floor(days / 7);
  return `${wks}w ago`;
}

type CreateErrors = { title?: string; link?: string; form?: string };

/** Floating "+" button and the "new walkthrough" form it opens. */
function NewWalkthroughFab({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<CreateErrors>({});

  function close() {
    if (busy) return;
    setOpen(false);
    setTitle("");
    setLink("");
    setDescription("");
    setErrors({});
  }

  function validate(): CreateErrors {
    const next: CreateErrors = {};
    if (!title.trim()) next.title = "Title is required";
    if (!link.trim()) {
      next.link = "Link is required";
    } else {
      try {
        const u = new URL(link.trim());
        if (u.protocol !== "http:" && u.protocol !== "https:")
          next.link = "Link must start with http:// or https://";
      } catch {
        next.link = "Enter a valid URL";
      }
    }
    return next;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const res = await fetch("/api/admin/walkthroughs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          link: link.trim(),
          description: description.trim(),
        }),
      });
      const data = await res.json();

      if (res.status === 401) {
        setErrors({ form: "Your session has expired. Please sign in again." });
        return;
      }
      if (!res.ok || data.success === false) {
        // 400 covers both Zod validation and the "already saved" duplicate-link case
        const fieldErrors = data.details?.fieldErrors as
          | Record<string, string[]>
          | undefined;
        if (fieldErrors) {
          setErrors({
            title: fieldErrors.title?.[0],
            link: fieldErrors.link?.[0],
          });
        } else {
          setErrors({ form: data.error ?? "Could not add walkthrough" });
        }
        return;
      }

      close();
      onCreated();
    } catch {
      setErrors({ form: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Add a new walkthrough"
        title="Add walkthrough"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#2ef2b0] text-black shadow-[0_8px_24px_rgba(46,242,176,0.35)] transition-transform hover:scale-105 active:scale-95"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add a new walkthrough"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          onClick={close}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
            className="w-full max-w-md rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] p-6"
          >
            <h2 className="mb-1 text-lg font-semibold text-white">
              Add Walkthrough
            </h2>
            <p className="mb-5 text-xs text-gray-500">
              Adds it straight to the Pending queue, same as items found through
              Discover.
            </p>

            <label className="mb-3 block">
              <span className="mb-1 block text-xs font-medium text-gray-400">
                Title
              </span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                className="w-full rounded-md border border-[#2a2a2a] bg-[#0d0d0d] px-3 py-2 text-sm text-white outline-none focus:border-[#2ef2b0]"
                placeholder="Transient Storage Opcodes in Solidity 0.8.24"
              />
              {errors.title && (
                <span className="mt-1 block text-xs text-red-400">
                  {errors.title}
                </span>
              )}
            </label>

            <label className="mb-3 block">
              <span className="mb-1 block text-xs font-medium text-gray-400">
                Link
              </span>
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="w-full rounded-md border border-[#2a2a2a] bg-[#0d0d0d] px-3 py-2 text-sm text-white outline-none focus:border-[#2ef2b0]"
                placeholder="https://example.com/writeup"
              />
              {errors.link && (
                <span className="mt-1 block text-xs text-red-400">
                  {errors.link}
                </span>
              )}
            </label>

            <label className="mb-4 block">
              <span className="mb-1 block text-xs font-medium text-gray-400">
                Description (optional)
              </span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-y rounded-md border border-[#2a2a2a] bg-[#0d0d0d] px-3 py-2 text-sm text-white outline-none focus:border-[#2ef2b0]"
              />
            </label>

            {errors.form && (
              <div className="mb-4 rounded-md border border-red-700/50 bg-red-900/30 px-3 py-2 text-xs text-red-300">
                {errors.form}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={close}
                disabled={busy}
                className="rounded-md px-4 py-2 text-sm font-medium text-gray-400 hover:text-white disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-md bg-[#2ef2b0] px-4 py-2 text-sm font-semibold text-black hover:brightness-95 disabled:opacity-60"
              >
                {busy ? "Adding..." : "Add Walkthrough"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default function ReviewQueuePage() {
  const router = useRouter();
  const [walkthroughs, setWalkthroughs] = useState<Walkthrough[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"pending" | "rejected">("pending");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchWalkthroughs = useCallback(async (status: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/walkthroughs?status=${status}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error ?? "Failed to load walkthroughs");
      } else {
        setWalkthroughs(data.walkthroughs ?? []);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWalkthroughs(filter);
  }, [filter, fetchWalkthroughs]);

  async function handleDelete(walkthroughId: string) {
    setDeletingId(walkthroughId);
    setDeleteError(null);
    try {
      await deleteWalkthrough(walkthroughId);
      setWalkthroughs((prev) => prev.filter((w) => w.id !== walkthroughId));
      setConfirmingId(null);
    } catch (e) {
      setDeleteError(
        e instanceof Error ? e.message : "Failed to delete walkthrough.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function handleCreated() {
    setJustAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 3000);

    if (filter === "pending") {
      fetchWalkthroughs("pending");
    } else {
      setFilter("pending"); // triggers the fetch via the effect above
    }
  }

  return (
    <div className="min-h-screen  text-white px-6 py-10 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Review Queue</h1>
          <p className="text-gray-400 mt-1">
            Walkthroughs waiting for your review.
          </p>
        </div>
        {!loading && (
          <span className="text-sm text-gray-400 mt-2">
            <span className="text-white font-semibold">
              {walkthroughs.length}
            </span>{" "}
            {filter === "pending" ? "pending" : "rejected"}
          </span>
        )}
      </div>

      {justAdded && (
        <div className="mb-4 rounded-md border border-[#2ef2b0]/40 bg-[#2ef2b0]/10 px-4 py-2 text-sm text-[#2ef2b0]">
          Walkthrough added to the Pending queue.
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 bg-[#1a1a1a] border border-[#2a2a2a] p-1 rounded-lg w-fit mb-6">
        {(["pending", "rejected"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
              filter === tab
                ? "bg-[#2ef2b0] text-black"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-900/30 border border-red-700/50 text-red-300 rounded-md px-4 py-3 text-sm mb-4">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-5 animate-pulse"
            >
              <div className="flex gap-2 mb-3">
                <div className="h-5 bg-[#2a2a2a] rounded w-24" />
                <div className="h-5 bg-[#2a2a2a] rounded w-16" />
              </div>
              <div className="h-4 bg-[#2a2a2a] rounded w-2/3 mb-2" />
              <div className="h-3 bg-[#2a2a2a] rounded w-full mb-1" />
              <div className="h-3 bg-[#2a2a2a] rounded w-4/5" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && walkthroughs.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mx-auto mb-3 opacity-40"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
          <p className="text-sm">No {filter} walkthroughs right now.</p>
        </div>
      )}

      {/* List */}
      {!loading && !error && walkthroughs.length > 0 && (
        <div className="space-y-3">
          {walkthroughs.map((w) => (
            <div
              key={w.id}
              role="link"
              tabIndex={0}
              onClick={() => router.push(`/admin/review/${w.id}`)}
              onKeyDown={(e) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  router.push(`/admin/review/${w.id}`);
                }
              }}
              className="w-full cursor-pointer text-left bg-[#1a1a1a] border border-[#2a2a2a] hover:border-[#3a3a3a] focus-visible:border-[#2ef2b0] outline-none rounded-lg p-5 transition-colors group"
            >
              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 rounded ${DIFFICULTY_COLOR[w.difficulty]}`}
                >
                  {w.difficulty}
                </span>
                <span className="text-xs text-gray-500">
                  Added {timeAgo(w.createdAt)}
                </span>
                <span className="text-xs text-gray-500">•</span>
                <span className="text-xs text-gray-500">
                  Added by {w.addedBy?.username}
                </span>
              </div>

              {/* Title row — the button only lives here from sm: up */}
              <div className="flex items-center justify-between gap-3 text-white font-semibold text-sm leading-snug mb-1">
                <h3 className="min-w-0 group-hover:text-[#2ef2b0] transition-colors">
                  {w.title}
                </h3>

                <div className="hidden shrink-0 sm:block">
                  {confirmingId === w.id ? (
                    <div
                      className="flex items-center gap-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="text-xs font-normal text-gray-400">
                        Delete this walkthrough?
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          autoFocus
                          disabled={deletingId === w.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmingId(null);
                            setDeleteError(null);
                          }}
                          className="h-9 rounded-lg bg-[#2a2a2a] px-4 text-sm font-medium text-gray-200 transition-colors hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === w.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(w.id);
                          }}
                          className="h-9 rounded-lg bg-red-700 px-4 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === w.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmingId(w.id);
                      }}
                      className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2a2a2a] px-3 text-sm font-medium text-gray-200 transition-colors hover:bg-red-900/40 hover:text-red-300"
                    >
                      Delete Walkthrough
                    </button>
                  )}
                </div>
              </div>

              {confirmingId === w.id && deleteError && (
                <p className="mb-2 text-right text-xs text-red-400 hidden sm:block">
                  {deleteError}
                </p>
              )}

              {/* Link */}
              <p className="text-[#2ef2b0] text-xs mb-2 truncate opacity-70">
                {w.link}
              </p>

              {/* Description */}
              {w.description && (
                <p className="text-gray-400 text-xs leading-relaxed line-clamp-2 mb-3">
                  {w.description}
                </p>
              )}

              {/* Categories */}
              {w.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3 sm:mb-0">
                  {w.categories.slice(0, 4).map(({ category }) => (
                    <span
                      key={category.id}
                      className="text-[10px] font-semibold uppercase tracking-wider border border-[#2a2a2a] text-gray-400 px-2 py-0.5 rounded"
                    >
                      {category.name}
                    </span>
                  ))}
                  {w.categories.length > 4 && (
                    <span className="text-[10px] text-gray-500 px-2 py-0.5">
                      +{w.categories.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Mobile-only action area, pinned to the bottom of the card */}
              <div className="sm:hidden">
                {confirmingId === w.id && deleteError && (
                  <p className="mb-2 text-xs text-red-400">{deleteError}</p>
                )}
                {confirmingId === w.id ? (
                  <div
                    className="flex flex-col gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-xs font-normal text-gray-400">
                      Delete this walkthrough?
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={deletingId === w.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmingId(null);
                          setDeleteError(null);
                        }}
                        className="h-9 flex-1 rounded-lg bg-[#2a2a2a] px-4 text-sm font-medium text-gray-200 transition-colors hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === w.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(w.id);
                        }}
                        className="h-9 flex-1 rounded-lg bg-red-700 px-4 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === w.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmingId(w.id);
                    }}
                    className="w-full inline-flex h-9 items-center justify-center rounded-lg bg-[#2a2a2a] px-3 text-sm font-medium text-gray-200 transition-colors hover:bg-red-900/40 hover:text-red-300"
                  >
                    Delete Walkthrough
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <NewWalkthroughFab onCreated={handleCreated} />
    </div>
  );
}
