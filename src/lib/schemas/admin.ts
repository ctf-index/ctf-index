import { z } from "zod";
import { difficultySchema } from "./walkthrough";

/* ---------- Dashboard ---------- */

export const activityActionSchema = z.enum([
  "added",
  "published",
  "rejected",
  "dead_link_flagged",
  "category_added",
  "description_updated",
  "reported",
]);
export type ActivityAction = z.infer<typeof activityActionSchema>;

const activitySchema = z
  .object({
    id: z.string().optional(),
    action: activityActionSchema,
    title: z.string(),
    // The dashboard route may name the date field either way
    createdAt: z.string().optional(),
    timestamp: z.string().optional(),
  })
  .transform((a) => ({
    id: a.id,
    action: a.action,
    title: a.title,
    createdAt: a.createdAt ?? a.timestamp ?? null,
  }));

/** GET /api/admin/dashboard */
export const dashboardResponseSchema = z.object({
  success: z.boolean(),
  stats: z.object({
    pendingReview: z.number(),
    published: z.number(),
    deadLinks: z.number(),
    categories: z.number(),
  }),
  recentActivity: z.array(activitySchema),
});

export type DashboardData = z.infer<typeof dashboardResponseSchema>;
export type ActivityItem = DashboardData["recentActivity"][number];

/* ---------- Discover ---------- */

/** POST /api/admin/discover (request) */
export const discoverRequestSchema = z.object({
  topic: z.string().trim().min(1, "Enter a topic to search").max(200, "Keep the topic under 200 characters"),
  totalWanted: z.number().int().min(1).max(30).optional(),
});

const discoverResultSchema = z.object({
  title: z.string(),
  description: z.string().nullish(),
  link: z.string(),
  source: z.string().optional(),
});

/** POST /api/admin/discover (response). Docs say `Results`; `results` is accepted too. */
export const discoverResponseSchema = z
  .object({
    success: z.boolean(),
    Results: z.array(discoverResultSchema).optional(),
    results: z.array(discoverResultSchema).optional(),
  })
  .transform((r) => ({ success: r.success, results: r.Results ?? r.results ?? [] }));

export type DiscoverResult = z.infer<typeof discoverResultSchema>;

/* ---------- Review (admin walkthroughs) ---------- */

export const walkthroughStatusSchema = z.enum(["pending", "verified", "rejected"]);
export type WalkthroughStatus = z.infer<typeof walkthroughStatusSchema>;

const categoryRef = z.object({ id: z.string(), name: z.string() });

/** Admin walkthrough. Categories may come as join rows `[{ category: {id,name} }]` or flat; both are normalised. */
export const adminWalkthroughSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullish(),
  link: z.string(),
  link_status: z.enum(["alive", "dead"]).nullish(),
  quality_score: z.number().nullish(),
  difficulty: difficultySchema.nullish(),
  status: walkthroughStatusSchema,
  archived_snapshot_link: z.string().nullish(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  last_checked_at: z.string(),
  addedBy: z.object({ id: z.string(), username: z.string() }).nullable().optional(),
  reviewedBy: z.object({ id: z.string(), username: z.string() }).nullable().optional(),
  categories: z
    .array(z.union([z.object({ category: categoryRef }), categoryRef]))
    .optional()
    .default([])
    .transform((items) => items.map((i) => ("category" in i ? i.category : i))),
});
export type AdminWalkthrough = z.infer<typeof adminWalkthroughSchema>;

/** GET /api/admin/walkthroughs/:id  (`walkthrough`) — falls back to `updated` if that is the key used. */
export const adminWalkthroughResponseSchema = z
  .object({
    walkthrough: adminWalkthroughSchema.optional(),
    updated: adminWalkthroughSchema.optional(),
  })
  .transform((r) => r.walkthrough ?? r.updated ?? null);

/** GET /api/admin/walkthroughs?status=... */
export const adminWalkthroughListSchema = z.object({
  walkthroughs: z.array(adminWalkthroughSchema),
});

/** What the review form must contain before a walkthrough can be published. */
export const publishFormSchema = z.object({
  description: z.string().trim().max(5000, "Keep the abstract under 5000 characters"),
  difficulty: difficultySchema.nullable().refine((v) => v !== null, "Choose a difficulty"),
  quality_score: z.number().int().min(0).max(10),
  categories: z.array(z.string()).min(1, "Add at least one category"),
});

/** POST /api/admin/link-health/check */
export const recheckResponseSchema = z.object({
  link_status: z.enum(["alive", "dead"]),
  last_checked: z.string().nullish(),
});
export type RecheckResult = z.infer<typeof recheckResponseSchema>;

/** When a walkthrough's link was last checked. */
export function checkedAt(w: { last_checked_at?: string | null }): string | null {
  return w.last_checked_at ?? null;
}

/* ---------- Categories (admin) ---------- */

export const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Enter a category name")
  .max(50, "Keep the name under 50 characters");

export const adminCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  writeupCount: z.number().default(0),
});
export type AdminCategory = z.infer<typeof adminCategorySchema>;

/** GET /api/admin/categories (with usage counts) */
export const adminCategoryListSchema = z.object({ categories: z.array(adminCategorySchema) });

/** POST / PATCH /api/admin/categories */
export const categoryMutationSchema = z.object({
  category: z.object({ id: z.string(), name: z.string() }),
});


/* ---------- Invite ---------- */

/** POST /api/admin/invite */
export const inviteRequestSchema = z.object({ canInviteForNewAdmin: z.boolean().default(false) });

export const inviteResponseSchema = z.object({ inviteUrl: z.string() });


/* ---------- Reports ---------- */

export const reportReasonSchema = z.enum(["dead_link", "wrong_info", "other"]);
export type ReportReason = z.infer<typeof reportReasonSchema>;

export const adminReportSchema = z.object({
  id: z.string(),
  reason: reportReasonSchema,
  message: z.string().nullish(),
  resolved: z.boolean(),
  createdAt: z.string(),
  walkthrough: z.object({
    id: z.string(),
    title: z.string(),
    link: z.string(),
    status: walkthroughStatusSchema,
  }),
});
export type AdminReport = z.infer<typeof adminReportSchema>;

/** GET /api/admin/reports?status=open|resolved */
export const adminReportListSchema = z.object({ reports: z.array(adminReportSchema) });
