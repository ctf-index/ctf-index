import type { Metadata } from "next";
import { ReviewDetailView } from "@/components/admin/review/ReviewDetailView";

export const metadata: Metadata = { title: "Review Walkthrough | CTF Index Admin" };

export default async function ReviewDetailPage({ params }: { params: Promise<{ walkthroughId: string }> }) {
  const { walkthroughId } = await params;
  return <ReviewDetailView walkthroughId={walkthroughId} />;
}
