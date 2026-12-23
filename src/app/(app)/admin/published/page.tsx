import type { Metadata } from "next";
import { PublishedView } from "@/components/admin/published/PublishedView";

export const metadata: Metadata = { title: "Published | CTF Index Admin" };

export default function PublishedPage() {
  return <PublishedView />;
}
