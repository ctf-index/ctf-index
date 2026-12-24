import { z } from "zod";

export const reportReasonSchema = z.enum(["dead_link", "wrong_info", "other"]);
export type ReportReason = z.infer<typeof reportReasonSchema>;

export const REPORT_REASON_LABEL: Record<ReportReason, string> = {
  dead_link: "The link is dead",
  wrong_info: "The information looks wrong",
  other: "Something else",
};

const reportResponseSchema = z.object({ success: z.boolean(), message: z.string().optional() });

/** POST /api/walkthroughs/:id/report — public, no auth required. */
export async function reportWalkthrough(walkthroughId: string, reason: ReportReason, message?: string): Promise<void> {
  const res = await fetch(`/api/walkthroughs/${encodeURIComponent(walkthroughId)}/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason, ...(message?.trim() ? { message: message.trim() } : {}) }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error((data?.error as string | undefined) ?? `Could not submit report (${res.status})`);
  }

  const parsed = reportResponseSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error("Received an unexpected response from the server");
}
