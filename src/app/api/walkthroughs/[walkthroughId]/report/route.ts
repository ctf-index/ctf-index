import { prisma } from "../../../../../db/client";
import { logActivity } from "@/lib/activityLog"; // adjust to your actual helper's path
import { z } from "zod";

const reportSchema = z.object({
  reason: z.enum(["dead_link", "wrong_info", "other"]),
  message: z.string().trim().max(500).optional(),
});

// Public — anyone reading a walkthrough can flag it, no admin session required.
export async function POST(req: Request, { params }: { params: Promise<{ walkthroughId: string }> }) {
  try {
    const { walkthroughId } = await params;
    const parsed = reportSchema.safeParse(await req.json());
    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const walkthrough = await prisma.walkthrough.findUnique({
      where: { id: walkthroughId },
      select: { id: true, title: true },
    });
    if (!walkthrough) {
      return Response.json({ error: "Walkthrough not found" }, { status: 404 });
    }

    const { reason, message } = parsed.data;

    await prisma.walkthroughReport.create({
      data: { walkthroughId, reason, message },
    });

    if (reason === "dead_link") {
      // Surfaces immediately in the admin Link Health "Dead only" filter.
      await prisma.walkthrough.update({ where: { id: walkthroughId }, data: { link_status: "dead" } });
      await logActivity("dead_link_flagged", walkthrough.title);
    } else {
      await logActivity("reported", walkthrough.title);
    }

    return Response.json({ success: true, message: "Report submitted" }, { status: 201 });
  } catch (error: any) {
    console.error("Failed to submit report:", error);
    return Response.json(
      { success: false, error: "Could not submit report", details: error.message },
      { status: 500 },
    );
  }
}
