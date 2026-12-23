import { CancelIcon, Spinner, TuneIcon, VerifiedIcon } from "../../icons";
import { CategoryPicker } from "./CategoryPicker";
import type { CategoryOption, Difficulty } from "@/lib/schemas/walkthrough";

const LEVELS: { value: Difficulty; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

type Props = {
  difficulty: Difficulty | null;
  onDifficulty: (d: Difficulty) => void;
  score: number;
  onScore: (n: number) => void;
  options: CategoryOption[];
  categories: string[];
  onCategories: (ids: string[]) => void;
  onResolveCategory: (name: string) => Promise<CategoryOption>;
  errors: { difficulty?: string; categories?: string };
  action: "idle" | "publishing" | "rejecting";
  onApprove: () => void;
  onReject: () => void;
};

export function TriageCard(p: Props) {
  const busy = p.action !== "idle";
  return (
    <section className="space-y-6 rounded-xl bg-surface-container-low p-4 md:p-6">
      <div className="flex items-center gap-2">
        <TuneIcon size={20} className="text-primary" />
        <h2 className="font-headline-md text-headline-md text-on-surface">Triage &amp; Classification</h2>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-label-meta text-label-meta text-on-surface-variant uppercase">Difficulty</span>
          <span className="font-label-meta text-label-meta text-tertiary">REQUIRED</span>
        </div>
        <div role="radiogroup" aria-label="Difficulty" className="grid grid-cols-3 gap-1 rounded-lg bg-surface-container p-1">
          {LEVELS.map((l) => {
            const on = p.difficulty === l.value;
            return (
              <button
                key={l.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => p.onDifficulty(l.value)}
                className={`rounded-md px-2 py-2 font-label-meta text-label-meta transition-colors ${
                  on ? "bg-primary-container text-on-primary" : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {l.label}
              </button>
            );
          })}
        </div>
        {p.errors.difficulty && <p className="font-body-sm text-body-sm text-error">{p.errors.difficulty}</p>}
      </div>

      <div className="space-y-3">
        <div className="flex items-end justify-between">
          <span className="font-label-meta text-label-meta text-on-surface-variant uppercase">Quality Score</span>
          <span className="font-headline-md text-headline-md text-on-surface">
            {p.score}
            <span className="text-on-surface-variant"> / 10</span>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={p.score}
          onChange={(e) => p.onScore(Number(e.target.value))}
          aria-label="Quality score"
          className="w-full accent-primary"
        />
        <div className="flex items-center justify-between font-label-meta text-label-meta text-on-surface-variant">
          <span>0 (Reject)</span>
          <span className="md:hidden">Direct Input: {p.score}</span>
          <input
            type="number"
            min={0}
            max={10}
            value={p.score}
            onChange={(e) => p.onScore(Math.min(10, Math.max(0, Math.round(Number(e.target.value) || 0))))}
            aria-label="Quality score value"
            className="hidden w-16 rounded-lg bg-surface-container px-2 py-1 text-center text-on-surface outline-none focus:ring-1 focus:ring-primary md:block"
          />
          <span>10 (Exemplary)</span>
        </div>
      </div>

      <CategoryPicker
        options={p.options}
        selected={p.categories}
        onChange={p.onCategories}
        onResolve={p.onResolveCategory}
        error={p.errors.categories}
      />

      <div className="flex flex-col gap-3 pt-2 md:grid md:grid-cols-2">
        <button
          type="button"
          onClick={p.onApprove}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary-container px-4 py-3 font-label-meta text-label-meta text-on-primary-fixed hover:opacity-90 disabled:opacity-60 md:order-2"
        >
          {p.action === "publishing" ? (
            <>
              <Spinner width={18} height={18} /> Publishing...
            </>
          ) : (
            <>
              <VerifiedIcon size={18} /> Approve &amp; Publish
            </>
          )}
        </button>
        <button
          type="button"
          onClick={p.onReject}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-surface-container-low px-4 py-3 font-label-meta text-label-meta text-error hover:bg-surface-container disabled:opacity-60 md:order-1"
        >
          {p.action === "rejecting" ? (
            <>
              <Spinner width={18} height={18} /> Rejecting...
            </>
          ) : (
            <>
              <CancelIcon size={18} /> Reject
            </>
          )}
        </button>
      </div>
    </section>
  );
}
