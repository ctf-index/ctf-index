import {
  publicWalkthroughsResponseSchema,
  type Difficulty,
  type PublicWalkthroughsResponse,
} from "../schemas/walkthrough";

export type SortOrder = "newest" | "quality";

export type WalkthroughQuery = {
  q?: string;
  difficulties?: Difficulty[];
  categories?: string[];
  sort?: SortOrder;
};

type Params = WalkthroughQuery & {
  cursor?: string | null;
  signal?: AbortSignal;
};

/** Public feed / search (verified walkthroughs only). Response is validated with Zod. */
export async function fetchPublicWalkthroughs({
  cursor,
  q,
  difficulties,
  categories,
  sort,
  signal,
}: Params = {}): Promise<PublicWalkthroughsResponse> {
  const qs = new URLSearchParams();
  if (cursor) qs.set("cursor", cursor);
  if (q) qs.set("q", q);
  if (difficulties?.length) qs.set("difficulty", difficulties.join(","));
  if (categories?.length) qs.set("categories", categories.join(","));
  if (sort && sort !== "newest") qs.set("sort", sort);
  const query = qs.toString();

  const res = await fetch(`/api/walkthroughs${query ? `?${query}` : ""}`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load walkthroughs (${res.status})`);
  }

  const parsed = publicWalkthroughsResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Unexpected /api/walkthroughs response", parsed.error);
    throw new Error("Received an unexpected response from the server");
  }
  return parsed.data;
}

/** DELETE /api/admin/walkthroughs/:id. Deletes walkthrough. */
export async function deleteWalkthrough(walkthroughId: string) {
  const res = await fetch(`/api/admin/walkthroughs/${walkthroughId}`, {
    method: "DELETE",
  });

  if (res.status === 401) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(
      data?.error ?? data?.message ?? `Could not delete walkthrough (${res.status})`,
    );
  }
}