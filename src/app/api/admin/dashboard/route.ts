import { prisma } from "../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [pendingReview, published, deadLinks, categories, recentActivity] = await Promise.all([
      prisma.walkthrough.count({ where: { status: "pending" } }),
      prisma.walkthrough.count({ where: { status: "verified" } }),
      prisma.walkthrough.count({ where: { status: "verified", link_status: "dead" } }),
      prisma.category.count(),
      prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { action: true, title: true, createdAt: true },
      })
    ]);

    return Response.json(
  {
    success: true,
    stats: { pendingReview, published, deadLinks, categories },
    recentActivity,
  },
  { status: 200 }
);
  } catch (error: any) {
    return Response.json({ success: false, error: "Failed to load dashboard", details: error.message }, { status: 500 });
  }
}