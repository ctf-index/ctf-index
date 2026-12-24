import type { Metadata } from "next";
import { LinkHealthView } from "@/components/admin/linkhealth/LinkHealthView";

export const metadata: Metadata = { title: "Link Health | CTF Index Admin" };

export default function LinkHealthPage() {
  return <LinkHealthView />;
}
