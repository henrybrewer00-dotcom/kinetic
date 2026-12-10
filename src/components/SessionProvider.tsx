"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type User = { name: string; email: string | null; image: string | null; provider: "google" | "github" };

type Ctx = { user: User | null; ready: boolean; signOut: () => Promise<void> };
const SessionCtx = createContext<Ctx>({ user: null, ready: false, signOut: async () => {} });

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/signout", { method: "POST" });
    setUser(null);
  }, []);

  return <SessionCtx.Provider value={{ user, ready, signOut }}>{children}</SessionCtx.Provider>;
}

export const useSession = () => useContext(SessionCtx);
