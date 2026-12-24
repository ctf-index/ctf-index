import { prisma } from "../db/client";
import { Activity_Action } from "../../generated/prisma/client";

export async function logActivity(
  action: Activity_Action,
  title: string,
  adminId?: string
) {
  try {
    await prisma.activityLog.create({
      data: { action, title, adminId },
    });
  } catch (error: any) {
    // Never let a logging failure break the actual operation it's attached to.
    console.error("Failed to write activity log:", error.message);
  }
}