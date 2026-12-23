import { prisma } from "../../../db/client";

const PAGE_SIZE = 10;
const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

// public walkthrough home feed and walkthrough search api
//
// Query params (all optional):
//   cursor=<id>                      pagination
//   category=<id>                    single category (kept for backwards compatibility)
//   categories=<id>,<id>             any-of category filter
//   difficulty=beginner,advanced     any-of difficulty filter
//   q=<text>                         searches title, description and category names
//   sort=newest | quality            default: newest
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");

    const categoryIds = [
      ...(searchParams.get("category")
        ? [searchParams.get("category") as string]
        : []),
      ...(searchParams.get("categories")?.split(",") ?? []),
    ]
      .map((id) => id.trim())
      .filter(Boolean);

    const difficulties = (searchParams.get("difficulty")?.split(",") ?? [])
      .map((d) => d.trim())
      .filter((d): d is (typeof DIFFICULTIES)[number] =>
        (DIFFICULTIES as readonly string[]).includes(d),
      );

    const q = (searchParams.get("q") ?? "").trim().slice(0, 100);
    const sort = searchParams.get("sort") === "quality" ? "quality" : "newest";

    const where = {
      status: "verified" as const,
      ...(categoryIds.length > 0 && {
        categories: { some: { category_id: { in: categoryIds } } },
      }),
      ...(difficulties.length > 0 && { difficulty: { in: difficulties } }),
      ...(q && {
        OR: [
          { title: { contains: q, mode: "insensitive" as const } },
          { description: { contains: q, mode: "insensitive" as const } },
          {
            categories: {
              some: {
                category: {
                  name: { contains: q, mode: "insensitive" as const },
                },
              },
            },
          },
        ],
      }),
    };

    const [walkthroughs, total] = await Promise.all([
      prisma.walkthrough.findMany({
        where,
        include: {
          categories: {
            include: { category: true },
            omit: { walkthrough_id: true, category_id: true },
          },
        },
        take: PAGE_SIZE,
        ...(cursor && { skip: 1, cursor: { id: cursor } }),
        orderBy:
          sort === "quality"
            ? [
                { quality_score: "desc" as const },
                { createdAt: "desc" as const },
                { id: "desc" as const },
              ]
            : [{ createdAt: "desc" as const }, { id: "desc" as const }],
      }),
      // total only needed once, on the first page
      cursor ? Promise.resolve(undefined) : prisma.walkthrough.count({ where }),
    ]);

    const nextCursor =
      walkthroughs.length === PAGE_SIZE
        ? walkthroughs[walkthroughs.length - 1].id
        : null;

    return Response.json(
      {
        success: true,
        message: "Walkthroughs fetched successfully",
        walkthroughs,
        nextCursor,
        ...(total !== undefined && { total }),
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.log("Failed to fetch walkthroughs: ", error.message);
    return Response.json(
      {
        success: false,
        error: "Error fetching walkthrough",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
