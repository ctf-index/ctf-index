import { prisma } from "../../../../../db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/options";
import { logActivity } from "../../../../../lib/activityLog"; // adjust path to your actual helper

// Rechecks one walkthrough's link and records whether it's still reachable.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { walkthroughId } = await req.json();
    if (!walkthroughId) {
      return Response.json({ error: "walkthroughId is required" }, { status: 400 });
    }

    const walkthrough = await prisma.walkthrough.findUnique({ where: { id: walkthroughId } });
    if (!walkthrough) {
      return Response.json({ error: "Walkthrough not found" }, { status: 404 });
    }

    let alive = false;
    try {
      // HEAD first; some sites reject HEAD, so fall back to a ranged GET.
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10_000);
      let res = await fetch(walkthrough.link, { method: "HEAD", redirect: "follow", signal: controller.signal });
      if (res.status === 405 || res.status === 501) {
        res = await fetch(walkthrough.link, {
          method: "GET",
          redirect: "follow",
          headers: { Range: "bytes=0-0" },
          signal: controller.signal,
        });
      }
      clearTimeout(timeout);
      alive = res.ok || (res.status >= 200 && res.status < 400);
    } catch {
      alive = false;
    }

    const link_status = alive ? "alive" : "dead";
    const now = new Date();

    const updated = await prisma.walkthrough.update({
      where: { id: walkthroughId },
      data: { link_status, last_checked_at: now }, // rename last_checked_at if your column differs
    });

    if (link_status === "dead") {
      await logActivity("dead_link_flagged", walkthrough.title);
    }

    return Response.json(
      { success: true, link_status: updated.link_status, last_checked: now.toISOString() },
      { status: 200 },
    );
  } catch (error: any) {
    console.log("Failed to recheck link: ", error.message);
    return Response.json(
      { success: false, error: "Error rechecking link", details: error.message },
      { status: 500 },
    );
  }
}
