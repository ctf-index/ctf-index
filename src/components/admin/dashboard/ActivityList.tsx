import type { ReactNode } from "react";
import { timeAgo } from "@/lib/time";
import type { ActivityAction, ActivityItem } from "@/lib/schemas/admin";

/** Wording for each ActivityAction: [text before the title, text after the title]. */
const WORDING: Record<ActivityAction, [string, string]> = {
  published: ["Published ", ""],
  added: ["Added ", " to Review Queue"],
  rejected: ["Rejected ", ""],
  dead_link_flagged: ["Flagged dead link on ", ""],
  category_added: ["Added category ", ""],
  description_updated: ["Updated description for ", ""],
  reported: ["Reported ", ""],
};

function Sentence({ item }: { item: ActivityItem }): ReactNode {
  const [before, after] = WORDING[item.action];
  return (
    <>
      {before}
      <span className="md:font-medium">‘{item.title}’</span>
      {after}
    </>
  );
}

export function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <div className="flex flex-col divide-y divide-outline-variant/20 overflow-hidden rounded-xl bg-surface-container-low shadow-sm md:divide-y-0 md:rounded-lg md:shadow-none">
      {items.map((item, i) => (
        <div
          key={item.id ?? `${item.action}-${item.createdAt}-${i}`}
          className="flex flex-col gap-1 p-4 transition-colors hover:bg-surface-container/60 md:flex-row md:items-center md:justify-between md:gap-0 md:px-4 md:py-3.5 md:hover:bg-surface-container-high/40"
        >
          <span className="min-w-0 font-body-md text-body-md leading-snug text-on-surface md:truncate md:pr-4 md:font-body-sm md:text-body-sm">
            <Sentence item={item} />
          </span>
          <span className="shrink-0 font-label-meta text-label-meta text-on-surface-variant md:text-on-surface-variant/70">
            {timeAgo(item.createdAt)}
          </span>
        </div>
      ))}
    </div>
  );
}
