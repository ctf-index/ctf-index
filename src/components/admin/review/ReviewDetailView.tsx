"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowBackIcon, ErrorIcon, Spinner } from "../../icons";
import { Toast, type ToastState } from "../Toast";
import { SourceCard } from "./SourceCard";
import { TriageCard } from "./TriageCard";
import { useAdminWalkthrough } from "@/hooks/useAdminWalkthrough";
import { useCategories } from "@/hooks/useCategories";
import { fetchCategories, createCategory } from "@/lib/api/categories";
import { updateWalkthrough } from "@/lib/api/admin";
import { publishFormSchema, type AdminWalkthrough, type WalkthroughStatus } from "@/lib/schemas/admin";
import type { CategoryOption, Difficulty } from "@/lib/schemas/walkthrough";
import { timeAgo } from "@/lib/time";

const STATUS_LABEL: Record<WalkthroughStatus, string> = {
  pending: "Pending Review",
  verified: "Published",
  rejected: "Rejected",
};

export function ReviewDetailView({ walkthroughId }: { walkthroughId: string }) {
  const { state, retry } = useAdminWalkthrough(walkthroughId);

  return (
    <div className="mx-auto w-full max-w-container-max px-margin py-6 md:py-10">
      <Link
        href="/admin/review"
        className="mb-6 inline-flex items-center gap-2 font-label-meta text-label-meta text-on-surface-variant hover:text-on-surface"
      >
        <ArrowBackIcon size={16} /> Back to Review Queue
      </Link>

      {state.status === "loading" && (
        <div className="flex items-center justify-center gap-3 py-24 text-on-surface-variant">
          <Spinner width={24} height={24} /> <span className="font-body-md text-body-md">Loading walkthrough...</span>
        </div>
      )}

      {state.status === "not-found" && (
        <div className="py-24 text-center">
          <h1 className="font-headline-md text-headline-md text-on-surface">Walkthrough not found</h1>
          <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
            It may have been deleted, or the link is wrong.
          </p>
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

      {state.status === "ready" && <ReviewForm walkthrough={state.walkthrough} />}
    </div>
  );
}

function ReviewForm({ walkthrough }: { walkthrough: AdminWalkthrough }) {
  const router = useRouter();
  const cats = useCategories();

  const [description, setDescription] = useState(walkthrough.description ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty | null>(walkthrough.difficulty ?? null);
  const [score, setScore] = useState(Math.round(walkthrough.quality_score ?? 0));
  const [selected, setSelected] = useState<string[]>(walkthrough.categories.map((c) => c.id));
  const [extra, setExtra] = useState<CategoryOption[]>(walkthrough.categories);
  const [action, setAction] = useState<"idle" | "publishing" | "rejecting">("idle");
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const loaded = cats.status === "ready" ? cats.items : [];
  const options = [...loaded, ...extra.filter((e) => !loaded.some((l) => l.id === e.id))];

  async function resolveCategory(name: string): Promise<CategoryOption> {
    const lower = name.toLowerCase();
    const existing = options.find((o) => o.name.toLowerCase() === lower);
    if (existing) return existing;

    let cat = await createCategory(name);
    if (!cat) {
      // 409: it exists but we didn't have it locally; refetch and match
      const fresh = await fetchCategories();
      cat = fresh.find((c) => c.name.toLowerCase() === lower) ?? null;
      if (!cat) throw new Error("Category already exists but could not be loaded");
    }
    const created = cat;
    setExtra((prev) => (prev.some((p) => p.id === created.id) ? prev : [...prev, created]));
    return created;
  }

  function finish(message: string) {
    setToast({ message, kind: "success" });
    timer.current = setTimeout(() => router.push("/admin/review"), 900);
  }

  async function approve() {
    setApiError(null);
    const parsed = publishFormSchema.safeParse({
      description,
      difficulty,
      quality_score: score,
      categories: selected,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setAction("publishing");
    try {
      await updateWalkthrough(walkthrough.id, {
        description: parsed.data.description,
        difficulty: parsed.data.difficulty as Difficulty,
        quality_score: parsed.data.quality_score,
        categories: parsed.data.categories,
        status: "verified",
        link: walkthrough.link,
      });
      finish("Walkthrough published");
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Could not publish");
      setAction("idle");
    }
  }

  async function reject() {
    setApiError(null);
    setAction("rejecting");
    try {
      await updateWalkthrough(walkthrough.id, { status: "rejected" });
      finish("Walkthrough rejected");
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Could not reject");
      setAction("idle");
    }
  }

  return (
    <>
      <header className="mb-8 flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:order-1 md:font-headline-lg md:text-headline-lg">
          {walkthrough.title}
        </h1>
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-surface-container-high px-3 py-1 font-label-meta text-label-meta text-tertiary-container uppercase md:order-2">
          {walkthrough.status === "pending" && <span className="size-2 animate-pulse rounded-full bg-tertiary" />}
          Status: {STATUS_LABEL[walkthrough.status]}
        </span>
        {walkthrough.createdAt && (
          <p className="font-body-sm text-body-sm text-on-surface-variant md:order-3">
            Added {timeAgo(walkthrough.createdAt)}
          </p>
        )}
      </header>

      {apiError && (
        <div role="alert" className="mb-6 flex items-start gap-2 rounded-lg bg-error-container p-3 text-on-error-container">
          <ErrorIcon size={18} className="mt-0.5 shrink-0" />
          <span className="font-body-sm text-body-sm">{apiError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SourceCard
            link={walkthrough.link}
            description={description}
            onDescriptionChange={setDescription}
            error={errors.description}
          />
        </div>
        <div className="lg:col-span-5">
          <TriageCard
            difficulty={difficulty}
            onDifficulty={setDifficulty}
            score={score}
            onScore={setScore}
            options={options}
            categories={selected}
            onCategories={setSelected}
            onResolveCategory={resolveCategory}
            errors={errors}
            action={action}
            onApprove={approve}
            onReject={reject}
          />
        </div>
      </div>

      <Toast toast={toast} />
    </>
  );
}
