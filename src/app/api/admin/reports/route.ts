import { prisma } from "../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";

// Reports visitors submitted via the public "Report a problem" dialog.
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const resolved = (searchParams.get("status") ?? "open") === "resolved";

    const reports = await prisma.walkthroughReport.findMany({
      where: { resolved },
      include: { walkthrough: { select: { id: true, title: true, link: true, status: true } } },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ success: true, reports }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to fetch reports:", error);
    return Response.json(
      { success: false, error: "Failed to fetch reports", details: error.message },
      { status: 500 },
    );
  }
}
