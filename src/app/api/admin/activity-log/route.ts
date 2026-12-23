import { prisma } from "../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit")) || 8, 50);
    const cursor = searchParams.get("cursor");

    const logs = await prisma.activityLog.findMany({
      take: limit,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: { createdAt: "desc" },
      select: { id: true, action: true, title: true, createdAt: true },
    });

    const nextCursor = logs.length === limit ? logs[logs.length - 1].id : null;

    return Response.json({ success: true, logs, nextCursor }, { status: 200 });
  } catch (error: any) {
    return Response.json(
      { success: false, error: "Failed to fetch activity log", details: error.message },
      { status: 500 }
    );
  }
}