import type { Metadata } from "next";
import { DiscoverView } from "@/components/admin/discover/DiscoverView";

export const metadata: Metadata = {
  title: "Discover — CTF Index Admin",
};

export default function AdminDiscoverPage() {
  return <DiscoverView />;
}
