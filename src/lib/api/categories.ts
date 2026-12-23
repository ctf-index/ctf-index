import { z } from "zod";
import { adminCategoryListSchema, categoryMutationSchema, type AdminCategory } from "../schemas/admin";
import { categoryListResponseSchema, type CategoryOption } from "../schemas/walkthrough";

/** Category list for the filters and the review form. Uses GET /api/admin/categories. */
export async function fetchCategories(signal?: AbortSignal): Promise<CategoryOption[]> {
  const res = await fetch("/api/admin/categories", { signal });
  if (!res.ok) throw new Error(`Failed to load categories (${res.status})`);

  const parsed = categoryListResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/categories response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data.categories;
}

const createCategoryResponseSchema = z.object({
  category: z.object({ id: z.string(), name: z.string() }),
});

/** POST /api/admin/categories. Returns the new category, or null if the name already exists (409). */
export async function createCategory(name: string): Promise<CategoryOption | null> {
  const res = await fetch("/api/admin/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  if (res.status === 409) return null;
  if (res.status === 401) throw new Error("Your session has expired. Please sign in again.");
  if (!res.ok) throw new Error(`Could not create category (${res.status})`);

  const parsed = createCategoryResponseSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error("Received an unexpected response from the server");
  return parsed.data.category;
}

/* ---------- Categories admin page ---------- */

/** Categories with how many writeups use each (GET /api/admin/categories). */
export async function fetchCategoriesWithCounts(signal?: AbortSignal): Promise<AdminCategory[]> {
  const res = await fetch("/api/admin/categories", { signal });
  if (!res.ok) throw new Error(`Failed to load categories (${res.status})`);
  const parsed = adminCategoryListSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/admin/categories response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data.categories;
}

/** PATCH /api/admin/categories/:id. Throws a readable message on 409 (name taken). */
export async function renameCategory(id: string, name: string): Promise<CategoryOption> {
  const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (res.status === 409) throw new Error("A category with that name already exists");
  if (res.status === 401) throw new Error("Your session has expired. Please sign in again.");
  if (!res.ok) throw new Error(`Could not rename category (${res.status})`);
  const parsed = categoryMutationSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error("Received an unexpected response from the server");
  return parsed.data.category;
}

/** DELETE /api/admin/categories/:id. Also removes the tag from every walkthrough. */
export async function deleteCategory(id: string): Promise<void> {
  const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (res.status === 401) throw new Error("Your session has expired. Please sign in again.");
  if (!res.ok) throw new Error(`Could not delete category (${res.status})`);
}
