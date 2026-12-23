import {
  adminWalkthroughListSchema,
  adminWalkthroughResponseSchema,
  recheckResponseSchema,
  type RecheckResult,
  dashboardResponseSchema,
  discoverRequestSchema,
  discoverResponseSchema,
  inviteRequestSchema,
  inviteResponseSchema,
  adminReportListSchema,
  type AdminReport,
  type AdminWalkthrough,
  type DashboardData,
  type DiscoverResult,
  type WalkthroughStatus,
} from "../schemas/admin";
import type { Difficulty } from "../schemas/walkthrough";

export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

async function errorMessage(res: Response, fallback: string): Promise<string> {
  if (res.status === 401) return "Your session has expired. Please sign in again.";
  const data = (await res.json().catch(() => null)) as { error?: unknown; message?: unknown } | null;
  if (typeof data?.error === "string") return data.error;
  if (typeof data?.message === "string") return data.message;
  return `${fallback} (${res.status})`;
}

/* ---------- Dashboard ---------- */

export async function fetchDashboard(signal?: AbortSignal): Promise<DashboardData> {
  const res = await fetch("/api/admin/dashboard", { signal });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load dashboard"));

  const parsed = dashboardResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/dashboard response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data;
}

/* ---------- Discover ---------- */

/** Web search via SerpApi. Nothing is saved. Default of 10 results costs one SerpApi credit. */
export async function discoverWalkthroughs(topic: string, totalWanted: number, signal?: AbortSignal): Promise<DiscoverResult[]> {
  const body = discoverRequestSchema.parse({ topic, totalWanted });

  const res = await fetch("/api/admin/discover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Search failed"));

  const parsed = discoverResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/discover response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }

  // Drop duplicate links within one result set
  const seen = new Set<string>();
  return parsed.data.results.filter((r) => (seen.has(r.link) ? false : (seen.add(r.link), true)));
}

/**
 * Saves a result as a pending walkthrough (POST /api/admin/walkthroughs).
 * Returns "added" (201) or "exists" (409, link already in the database).
 */
export async function addWalkthroughToQueue(result: DiscoverResult): Promise<"added" | "exists"> {
  const res = await fetch("/api/admin/walkthroughs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: result.title,
      link: result.link,
      ...(result.description ? { description: result.description } : {}),
    }),
  });

  if (res.status === 409) return "exists";
  if (!res.ok) throw new Error(await errorMessage(res, "Could not add to review queue"));
  return "added";
}

/* ---------- Review ---------- */

const STATUSES: WalkthroughStatus[] = ["pending", "verified", "rejected"];

/**
 * Loads one walkthrough. Uses GET /api/admin/walkthroughs/:id when the route has it;
 * otherwise (404/405) falls back to scanning the status lists.
 */
/** GET /api/admin/walkthroughs/:id */
export async function fetchAdminWalkthrough(id: string, signal?: AbortSignal): Promise<AdminWalkthrough> {
  const res = await fetch(`/api/admin/walkthroughs/${encodeURIComponent(id)}`, { signal });

  if (res.status === 404) throw new NotFoundError("Walkthrough not found");
  if (res.status === 401) throw new Error("Your session has expired. Please sign in again.");
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load walkthrough"));

  const parsed = adminWalkthroughResponseSchema.safeParse(await res.json());
  if (!parsed.success || !parsed.data) {
    console.error("Unexpected /api/admin/walkthroughs/:id response", parsed.success ? null : parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data;
}

/** GET /api/admin/walkthroughs?status=... */
export async function fetchAdminWalkthroughs(
  status: WalkthroughStatus,
  signal?: AbortSignal,
): Promise<AdminWalkthrough[]> {
  const res = await fetch(`/api/admin/walkthroughs?status=${status}`, { signal });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load walkthroughs"));
  const parsed = adminWalkthroughListSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/walkthroughs response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data.walkthroughs;
}

export type WalkthroughPatch = {
  title?: string;
  description?: string;
  /** Required by the API when status becomes "verified" (it triggers archiving). */
  link?: string;
  quality_score?: number;
  difficulty?: Difficulty;
  status?: WalkthroughStatus;
  /** Category ids. Replaces the existing links entirely. */
  categories?: string[];
};

/** PATCH /api/admin/walkthroughs/:id */
export async function updateWalkthrough(id: string, patch: WalkthroughPatch): Promise<void> {
  const res = await fetch(`/api/admin/walkthroughs/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (res.status === 400) {
    throw new Error(
      (await errorMessage(res, "Archiving failed while publishing")) || "Archiving failed while publishing",
    );
  }
  if (!res.ok) throw new Error(await errorMessage(res, "Update failed"));
}

/** Re-checks one walkthrough's link (POST /api/admin/link-health/check). */
export async function recheckLink(walkthroughId: string): Promise<RecheckResult> {
  const res = await fetch("/api/admin/link-health/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ walkthroughId }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Link check failed"));
  const parsed = recheckResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected recheck response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data;
}

/**
 * Generates a one-time invite link (POST /api/admin/invite). Only an admin with
 * invite permission can call this; the API enforces it (403 otherwise).
 */
export async function createInvite(canInviteForNewAdmin: boolean): Promise<string> {
  const body = inviteRequestSchema.parse({ canInviteForNewAdmin });

  const res = await fetch("/api/admin/invite", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (res.status === 403) throw new Error("You don't have permission to invite admins");
  if (res.status === 401) throw new Error("Your session has expired. Please sign in again.");
  if (!res.ok) throw new Error(await errorMessage(res, "Could not create invite"));

  const parsed = inviteResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/invite response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data.inviteUrl;
}

/* ---------- Reports ---------- */

export async function fetchReports(status: "open" | "resolved", signal?: AbortSignal): Promise<AdminReport[]> {
  const res = await fetch(`/api/admin/reports?status=${status}`, { signal });
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load reports"));

  const parsed = adminReportListSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/reports response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data.reports;
}

/** PATCH /api/admin/reports/:id */
export async function setReportResolved(id: string, resolved: boolean): Promise<void> {
  const res = await fetch(`/api/admin/reports/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resolved }),
  });
  if (!res.ok) throw new Error(await errorMessage(res, "Could not update report"));
}
