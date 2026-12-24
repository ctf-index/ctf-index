import { prisma } from "../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";

// Published writeups with their link status, for the Link Health admin page.
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const walkthroughs = await prisma.walkthrough.findMany({
      where: { status: "verified" },
      include: {
        categories: { include: { category: true }, omit: { walkthrough_id: true, category_id: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ success: true, walkthroughs }, { status: 200 });
  } catch (error: any) {
    console.log("Failed to fetch link health: ", error.message);
    return Response.json(
      { success: false, error: "Error fetching link health", details: error.message },
      { status: 500 },
    );
  }
}
