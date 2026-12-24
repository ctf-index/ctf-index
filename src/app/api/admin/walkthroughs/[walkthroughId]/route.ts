import { prisma } from "../../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/options";
import { logActivity } from "@/lib/activityLog";
import { z } from "zod";

const patchWalkthroughSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  link: z.string().url().optional(),
  link_status: z.enum(["alive", "dead"]).optional(),
  quality_score: z.number().int().min(0).max(10).optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  status: z.enum(["pending", "verified", "rejected"]).optional(),
  categories: z.array(z.string().uuid()).optional(),
});

// method to archive walkthrough link
async function archiveUrl(originalUrl: string): Promise<string | null> {
  try {
    const res = await fetch("https://web.archive.org/save", {
      method: "POST",
      headers: {
        Authorization: `LOW ${process.env.ARCHIVE_ACCESS_KEY}:${process.env.ARCHIVE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: `url=${encodeURIComponent(originalUrl)}`,
    });

    if (!res.ok) return null;

    const data = await res.json();

    // SPN2 returns a job_id — the capture happens asynchronously
    return data.job_id ? `https://web.archive.org/web/${originalUrl}` : null;
  } catch (error: any) {
    console.log("Archiving failed:", error.message);
    return null;
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ walkthroughId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { walkthroughId } = await params;
  const walkthrough = await prisma.walkthrough.findUnique({
    where: { id: walkthroughId },
    include: {
      categories: { include: { category: true }, omit: { walkthrough_id: true, category_id: true } },
      addedBy: { select: { id: true, username: true } },
      reviewedBy: { select: { id: true, username: true } },
    },
  });
  if (!walkthrough) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ success: true, walkthrough });
}

// Update Walkthrough
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ walkthroughId: string }> },
) {
  try {
    const { walkthroughId } = await params;
    const session = await getServerSession(authOptions);
    const adminId = session?.user.id;

    if (!adminId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await req.json();
    const parsed = patchWalkthroughSchema.safeParse(rawBody);

    if (!parsed.success) {
      return Response.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const body = parsed.data;
    let archived_snapshot_link: string | undefined;
    let archiveWarning: string | undefined;

    if (body.status === "verified" && body.link) {
      const result = await archiveUrl(body.link);

      if (result) {
        archived_snapshot_link = result;
      } else {
        console.log(
          `Archiving failed for ${body.link} — publishing without snapshot`,
        );
        archiveWarning =
          "Could not archive this link automatically. The walkthrough was still published, but has no fallback snapshot if the original link ever goes dead.";
      }
    }

    const updated = await prisma.walkthrough.update({
      where: { id: walkthroughId },
      data: {
        ...(body.link && { title: body.link }),
        ...(body.title && { title: body.title }),
        ...(body.description && { description: body.description }),
        ...(body.link_status && { link_status: body.link_status }),
        ...(body.quality_score !== undefined && {
          quality_score: body.quality_score,
        }),
        ...(archived_snapshot_link && { archived_snapshot_link }),
        ...(body.difficulty && { difficulty: body.difficulty }),
        ...(body.status && { status: body.status }),
        reviewed_by: adminId,
      },
      include: {
        categories: {
          select: {
            category: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (body.categories) {
      await prisma.$transaction([
        prisma.walkthroughCategory.deleteMany({
          where: { walkthrough_id: walkthroughId },
        }),
        prisma.walkthroughCategory.createMany({
          data: body.categories.map((categoriesId: string) => ({
            walkthrough_id: walkthroughId,
            category_id: categoriesId,
          })),
        }),
      ]);
    }

    if (body.status === "verified") {
      await logActivity("published", updated.title, adminId);
    } else if (body.status === "rejected") {
      await logActivity("rejected", updated.title, adminId);
    }

    return Response.json(
      {
        success: true,
        message: (archiveWarning ? archiveWarning : "Walkthrough updated successfully"),
        updated,

      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("Failed to update walkthrough:", error);
    return Response.json(
      { error: "Failed to update walkthrough", details: error.message },
      { status: 500 },
    );
  }
}

// Delete Walkthrough
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ walkthroughId: string }> },
) {
  try {
    const { walkthroughId } = await params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return Response.json(
        { success: false, message: "Not Authenticated" },
        { status: 401 },
      );
    }

    if (!walkthroughId) {
      return Response.json(
        { success: false, error: "Missing required field: 'walkthroughId'" },
        { status: 400 },
      );
    }

    await prisma.$transaction([
      prisma.walkthroughCategory.deleteMany({
        where: { walkthrough_id: walkthroughId },
      }),

      prisma.walkthrough.delete({
        where: { id: walkthroughId },
      }),
    ]);

    return Response.json(
      { success: true, message: "Walkthrough deleted" },
      { status: 200 },
    );
  } catch (error: any) {
    console.log("Error in deleting walkthrough route: ", error.message);
    return Response.json(
      {
        success: false,
        error: "Error deleting walkthrough",
        details: error.message,
      },
      { status: 500 },
    );
  }
}
