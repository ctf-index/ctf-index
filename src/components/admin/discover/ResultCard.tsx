import { AddCircleIcon, CheckCircleIcon, OpenInNewIcon, Spinner } from "../../icons";
import type { DiscoverResult } from "@/lib/schemas/admin";

export type AddStatus = "idle" | "adding" | "added" | "exists" | "error";

type Props = {
  result: DiscoverResult;
  status: AddStatus;
  error?: string;
  onAdd: () => void;
};

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value);

const BUTTON_BASE =
  "flex w-full items-center justify-center gap-space-xs rounded-lg px-space-md py-2 font-label-button text-label-button transition-colors md:w-auto";

function AddButton({ status, error, onAdd }: Pick<Props, "status" | "error" | "onAdd">) {
  if (status === "added" || status === "exists") {
    return (
      <button type="button" disabled className={`${BUTTON_BASE} cursor-default bg-primary-container text-on-primary-container`}>
        <CheckCircleIcon size={16} />
        <span>{status === "added" ? "Added" : "Already added"}</span>
      </button>
    );
  }

  if (status === "adding") {
    return (
      <button type="button" disabled className={`${BUTTON_BASE} cursor-wait bg-surface-container text-on-surface-variant`}>
        <Spinner className="h-4 w-4 animate-spin text-primary" />
        <span>Adding...</span>
      </button>
    );
  }

  if (status === "error") {
    return (
      <button
        type="button"
        onClick={onAdd}
        title={error}
        className={`${BUTTON_BASE} bg-error-container/30 text-error hover:bg-error-container/50 active:scale-95`}
      >
        <span>Failed. Try again</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      className={`${BUTTON_BASE} bg-surface-container-high text-on-surface hover:bg-surface-variant active:scale-95 md:bg-surface-container md:hover:bg-surface-container-high`}
    >
      <AddCircleIcon size={16} className="text-primary" />
      <span>Add to Review Queue</span>
    </button>
  );
}

export function ResultCard({ result, status, error, onAdd }: Props) {
  const { title, description, link } = result;

  return (
    <article
      className={`group flex flex-col justify-between gap-space-sm rounded-xl p-space-md transition-colors duration-150 md:flex-row md:items-start md:gap-space-md md:p-space-lg ${
        status === "added" || status === "exists"
          ? "bg-surface-container-low ring-1 ring-primary-container/30 md:bg-surface-container-lowest"
          : "bg-surface-container-low hover:bg-surface-container md:bg-surface-container-lowest md:hover:bg-surface-container-low"
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <h2 className="font-headline-sm text-headline-sm font-semibold leading-snug tracking-tight text-on-surface transition-colors md:font-medium md:group-hover:text-primary">
          {title}
        </h2>

        {/* Opens the page in a new tab so it can be previewed before queueing */}
        {isHttpUrl(link) ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in a new tab to preview"
            className="inline-flex max-w-full items-center gap-1 font-label-code text-[11px] text-primary hover:underline md:text-label-code md:text-on-surface-variant md:hover:text-primary"
          >
            <span className="truncate">{link}</span>
            <OpenInNewIcon size={12} className="shrink-0" />
          </a>
        ) : (
          <div className="truncate font-label-code text-[11px] text-on-surface-variant md:text-label-code">{link}</div>
        )}

        {description && (
          <p className="line-clamp-3 pt-1 font-body-sm text-body-sm leading-relaxed text-on-surface-variant md:line-clamp-2">
            {description}
          </p>
        )}
      </div>

      <div className="shrink-0 pt-1 md:pl-space-md">
        <AddButton status={status} error={error} onAdd={onAdd} />
      </div>
    </article>
  );
}
