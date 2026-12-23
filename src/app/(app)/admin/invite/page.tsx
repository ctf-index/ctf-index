import type { Metadata } from "next";
import { InviteView } from "@/components/admin/invite/InviteView";

export const metadata: Metadata = { title: "Invite Admin | CTF Index Admin" };

export default function InvitePage() {
  return <InviteView />;
}
