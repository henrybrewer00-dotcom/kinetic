import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { isProvider, providers, STATE_COOKIE } from "@/lib/auth";

// Starts the OAuth flow: redirects to Google / GitHub.
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const origin = new URL(req.url).origin;
  if (!isProvider(provider)) return NextResponse.redirect(`${origin}/signin?error=provider`);
  const cfg = providers[provider];
  const clientId = cfg.clientId();
  if (!clientId || !process.env.AUTH_SECRET) return NextResponse.redirect(`${origin}/signin?error=config`);

  const state = randomBytes(16).toString("hex");
  const url = new URL(cfg.authUrl);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", `${origin}/api/auth/${provider}/callback`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", cfg.scope);
  url.searchParams.set("state", state);

  const res = NextResponse.redirect(url);
  res.cookies.set(STATE_COOKIE, state, { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https"), path: "/", maxAge: 600 });
  return res;
}
