import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

// Wraps every /admin/* page (sign-in and sign-up are rendered bare by AdminShell).
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
