import { getJson } from "serpapi";

const PAGE_SIZE = 10;
const MAX_RESULTS = 30;
const MAX_PAGES = 5; // safety cap: each page costs one SerpApi credit

// Sites that never have useful CTF writeups
const BLOCKED_DOMAINS = [
  "pinterest.com",
  "facebook.com",
  "instagram.com",
  "amazon.com",
  "ebay.com",
  "quora.com",
];

function buildCtfQuery(topic: string): string {
  const t = topic.trim();
  const hasCtf = /\b(ctf|capture the flag)\b/i.test(t);
  const hasWriteup = /\b(write-?ups?|walkthroughs?)\b/i.test(t);

  const parts = [t];
  if (!hasCtf) parts.push('(CTF OR "capture the flag")');
  if (!hasWriteup) parts.push('(writeup OR "write-up" OR walkthrough)');
  parts.push(...BLOCKED_DOMAINS.map((d) => `-site:${d}`));

  return parts.join(" ");
}

// Walkthrough Search
export async function POST(req: Request) {
  try {
    const { topic, totalWanted } = await req.json();

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return Response.json(
        { success: false, error: "Missing 'topic' in request body" },
        { status: 400 },
      );
    }

    const wanted = Number(totalWanted);
    const resultCount = Math.min(
      Math.max(Number.isFinite(wanted) ? Math.floor(wanted) : 10, 1),
      MAX_RESULTS,
    );

    const q = buildCtfQuery(topic);
    const seen = new Set<string>();
    const collected: any[] = [];

    for (let page = 0; page < MAX_PAGES; page++) {
      const response = await getJson({
        engine: "google",
        api_key: process.env.SERP_API_KEY,
        q,
        start: page * PAGE_SIZE,
        hl: "en",
        gl: "us",
        filter: 0, // don't let Google hide "similar" results
      });

      const pageResults: any[] = response.organic_results ?? [];

      for (const item of pageResults) {
        if (!item.link || seen.has(item.link)) continue;
        seen.add(item.link);
        collected.push(item);
      }

      if (collected.length >= resultCount) break; // got enough
      if (pageResults.length === 0) break; // nothing left
      if (!response.serpapi_pagination?.next) break; // last page
    }

    const results = collected.slice(0, resultCount).map((item: any) => ({
      title: item.title,
      description: item.snippet ?? "",
      link: item.link,
      source: "web",
    }));

    return Response.json(
      {
        success: true,
        message: "Web search result fetched successfully",
        Length: results.length,
        Results: results,
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error("SerpApi search failed:", error);

    return Response.json(
      {
        success: false,
        error: "Web search failed",
        details: error.message ?? "Unknown error",
      },
      { status: 500 },
    );
  }
}