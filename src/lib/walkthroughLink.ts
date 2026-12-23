import type { PublicWalkthrough } from "./schemas/walkthrough";

/** If the original link is dead, send readers to the archived snapshot instead. */
export function getWalkthroughHref(w: PublicWalkthrough): string {
  return w.link_status === "dead" && w.archived_snapshot_link ? w.archived_snapshot_link : w.link;
}
