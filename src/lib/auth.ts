import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "kinetic_session";
export const STATE_COOKIE = "kinetic_oauth_state";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export type SessionUser = {
  name: string;
  email: string | null;
  image: string | null;
  provider: "google" | "github";
};

export const providers = {
  google: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scope: "openid email profile",
    clientId: () => process.env.GOOGLE_CLIENT_ID,
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET,
  },
  github: {
    authUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    scope: "read:user user:email",
    clientId: () => process.env.GITHUB_CLIENT_ID,
    clientSecret: () => process.env.GITHUB_CLIENT_SECRET,
  },
} as const;

export type ProviderName = keyof typeof providers;

export function isProvider(p: string): p is ProviderName {
  return p === "google" || p === "github";
}

function mac(body: string, secret: string) {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function signSession(user: SessionUser): string | null {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  const body = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + SESSION_MAX_AGE * 1000 })).toString("base64url");
  return `${body}.${mac(body, secret)}`;
}

export function readSession(token: string | undefined): SessionUser | null {
  const secret = process.env.AUTH_SECRET;
  if (!secret || !token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = mac(body, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return { name: data.name, email: data.email ?? null, image: data.image ?? null, provider: data.provider };
  } catch {
    return null;
  }
}
