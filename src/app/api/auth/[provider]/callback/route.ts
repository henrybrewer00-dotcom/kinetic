import { NextRequest, NextResponse } from "next/server";
import { isProvider, providers, SESSION_COOKIE, SESSION_MAX_AGE, signSession, STATE_COOKIE, type SessionUser } from "@/lib/auth";

async function loadProfile(provider: "google" | "github", token: string): Promise<SessionUser | null> {
  if (provider === "google") {
    const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return null;
    const p = await r.json();
    return { name: p.name || p.email || "Google user", email: p.email ?? null, image: p.picture ?? null, provider };
  }
  const r = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${token}`, "User-Agent": "kinetic", Accept: "application/vnd.github+json" },
  });
  if (!r.ok) return null;
  const p = await r.json();
  return { name: p.name || p.login || "GitHub user", email: p.email ?? null, image: p.avatar_url ?? null, provider };
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const url = new URL(req.url);
  const origin = url.origin;
  const fail = (why: string) => NextResponse.redirect(`${origin}/signin?error=${why}`);
  if (!isProvider(provider)) return fail("provider");

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const saved = req.cookies.get(STATE_COOKIE)?.value;
  if (!code || !state || !saved || state !== saved) return fail("state");

  const cfg = providers[provider];
  const clientId = cfg.clientId();
  const clientSecret = cfg.clientSecret();
  if (!clientId || !clientSecret) return fail("config");

  const tokenRes = await fetch(cfg.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: `${origin}/api/auth/${provider}/callback`,
    }),
  });
  if (!tokenRes.ok) return fail("token");
  const { access_token } = await tokenRes.json();
  if (!access_token) return fail("token");

  const user = await loadProfile(provider, access_token);
  const session = user && signSession(user);
  if (!session) return fail("profile");

  const res = NextResponse.redirect(`${origin}/components`);
  res.cookies.set(SESSION_COOKIE, session, { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https"), path: "/", maxAge: SESSION_MAX_AGE });
  res.cookies.delete(STATE_COOKIE);
  return res;
}
