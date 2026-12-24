import { prisma } from "../../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/options";
import { z } from "zod";

const patchSchema = z.object({ resolved: z.boolean() });

// Marks a report resolved, or reopens one.
export async function PATCH(req: Request, { params }: { params: Promise<{ reportId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { reportId } = await params;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const updated = await prisma.walkthroughReport.update({
      where: { id: reportId },
      data: { resolved: parsed.data.resolved },
    });

    return Response.json({ success: true, report: updated }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to update report:", error);
    return Response.json(
      { success: false, error: "Failed to update report", details: error.message },
      { status: 500 },
    );
  }
}
