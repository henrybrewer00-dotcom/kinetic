import { NextResponse } from "next/server";
import { track } from "@vercel/analytics/server";

// `npx <site>/kinetic-mcp.tgz` lands here. Count the install, then hand over the package.
export async function GET(req: Request) {
  const agent = (req.headers.get("user-agent") || "").split(" ")[0] || "unknown";
  try { await track("mcp_install", { client: agent.slice(0, 60) }); } catch {}
  return NextResponse.redirect(new URL("/dl/kinetic-mcp.tgz", req.url), 302);
}
