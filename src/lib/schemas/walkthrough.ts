import { z } from "zod";

export const difficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
export type Difficulty = z.infer<typeof difficultySchema>;

const categorySchema = z.object({ id: z.string(), name: z.string() });

/**
 * GET /api/walkthroughs may return categories as join rows
 * `[{ category: { id, name } }]` (Prisma include) or already flat `[{ id, name }]`.
 * Both are normalised to `[{ id, name }]`.
 */
const categoriesSchema = z
  .array(z.union([z.object({ category: categorySchema }), categorySchema]))
  .optional()
  .default([])
  .transform((items) => items.map((item) => ("category" in item ? item.category : item)));

export const publicWalkthroughSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullish(),
  link: z.string(),
  link_status: z.enum(["alive", "dead"]).nullish(),
  quality_score: z.number().nullish(),
  difficulty: difficultySchema.nullish(),
  archived_snapshot_link: z.string().nullish(),
  createdAt: z.string().optional(),
  categories: categoriesSchema,
});

export const publicWalkthroughsResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  walkthroughs: z.array(publicWalkthroughSchema),
  nextCursor: z.string().nullable().optional(),
  /** Only present on the first page (no cursor). */
  total: z.number().optional(),
});

/** GET /api/admin/categories */
export const categoryListResponseSchema = z.object({
  success: z.boolean(),
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      writeupCount: z.number().optional(),
    }),
  ),
});

export type PublicWalkthrough = z.infer<typeof publicWalkthroughSchema>;
export type PublicWalkthroughsResponse = z.infer<typeof publicWalkthroughsResponseSchema>;
export type CategoryOption = z.infer<typeof categoryListResponseSchema>["categories"][number];
