import type { Metadata } from "next";
import { HomeFeed } from "@/components/public/HomeFeed";

export const metadata: Metadata = {
  title: "CTF Index — Web3 CTF Walkthroughs",
  description: "Curated, quality-checked writeups for Solidity vulnerabilities and smart contract security challenges.",
};

export default function HomePage() {
  return <HomeFeed />;
}
