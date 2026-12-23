import type { Metadata } from "next";
import { SearchPage } from "@/components/search/SearchPage";

export const metadata: Metadata = {
  title: "Search — CTF Index",
  description: "Search curated Web3 CTF walkthroughs by vulnerability, difficulty and category.",
};

export default function Page() {
  return <SearchPage />;
}
