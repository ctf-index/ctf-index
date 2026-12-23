import type { Metadata } from "next";
import { DashboardView } from "@/components/admin/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard — CTF Index Admin",
};

export default function AdminDashboardPage() {
  return <DashboardView />;
}
