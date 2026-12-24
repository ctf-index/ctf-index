import { TerminalIcon } from "../../icons";

export const QUICK_QUERIES = [
  { label: "erc4626 inflation attack", query: "erc4626 inflation attack share manipulation" },
  { label: "tstore reentrancy", query: "evm transient storage tstore reentrancy" },
  { label: "merkle proof leaf collision", query: "merkle proof leaf collision openzeppelin" },
];

export function EmptyState({
  title = "Enter a topic above to search for writeups",
  body = "Submit vulnerability concepts, CTF competition titles, protocol names, or specific opcodes to dispatch our automated web crawler.",
  onQuickQuery,
}: {
  title?: string;
  body?: string;
  onQuickQuery: (query: string) => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl bg-surface-container-lowest px-space-md py-space-xl text-center md:py-20">
      <div className="mb-space-md flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
        <TerminalIcon size={26} />
      </div>
      <h3 className="mb-1 font-headline-sm text-headline-sm text-on-surface">{title}</h3>
      <p className="mb-space-lg max-w-md font-body-sm text-body-sm text-on-surface-variant">{body}</p>
      <div className="flex flex-wrap items-center justify-center gap-space-xs font-label-code text-label-code text-outline">
        <span className="mr-1 font-label-meta text-label-meta text-on-surface-variant">QUICK QUERIES:</span>
        {QUICK_QUERIES.map(({ label, query }) => (
          <button
            key={query}
            type="button"
            onClick={() => onQuickQuery(query)}
            className="rounded bg-surface-container px-2 py-1 transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LoadingState() {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-xl bg-surface-container-lowest px-space-md py-space-xl text-center md:py-24"
    >
      <div className="mb-space-md flex h-10 w-10 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-surface-container-high border-t-primary" />
      </div>
      <span className="mb-1 font-label-code text-label-code text-primary">DISPATCHING CRAWLER THREADS...</span>
      <p className="font-label-meta text-label-meta uppercase tracking-wider text-on-surface-variant">
        Querying index nodes • Aggregating unparsed writeups
      </p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-space-md rounded-xl bg-surface-container-lowest px-space-md py-space-xl text-center">
      <p className="font-body-sm text-body-sm text-error">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-surface-container-high px-space-md py-space-sm font-label-button text-label-button text-on-surface transition-colors hover:bg-surface-bright"
      >
        Try again
      </button>
    </div>
  );
}
