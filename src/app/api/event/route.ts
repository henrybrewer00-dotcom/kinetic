import { NextResponse } from "next/server";
import { track } from "@vercel/analytics/server";
import { bySlug } from "@/lib/catalog";

// The MCP server reports which component an agent fetched or added. Only the tool and the slug.
const TOOLS = new Set(["add", "get"]);

export async function POST(req: Request) {
  let body: { tool?: string; slug?: string } = {};
  try { body = await req.json(); } catch {}
  const tool = String(body.tool || "");
  const slug = String(body.slug || "");
  if (!TOOLS.has(tool) || !bySlug(slug)) return new NextResponse(null, { status: 204 });
  try { await track(`mcp_${tool}`, { slug }); } catch {}
  return new NextResponse(null, { status: 204 });
}
