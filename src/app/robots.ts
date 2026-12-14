import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Everything public is meant to be found, by search engines and by AI agents.
// The library is personal (it lives in your browser), the API and the MCP download are not pages.
const PRIVATE = ["/api/", "/library", "/dl/", "/kinetic-mcp.tgz", "/signin", "/signup"];
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "cohere-ai", "meta-externalagent", "DuckAssistBot", "MistralAI-User"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI, allow: ["/", "/llms.txt", "/c/"], disallow: PRIVATE },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
