"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";

/** Buckets keep the event list readable in the Vercel dashboard. */
const bucket = (s: number) => (s < 5 ? "0–5s" : s < 15 ? "5–15s" : s < 30 ? "15–30s" : s < 60 ? "30–60s" : s < 180 ? "1–3m" : s < 600 ? "3–10m" : "10m+");
const page = (p: string) => (p.startsWith("/components/") ? "/components/[slug]" : p);

/**
 * Sends three kinds of events per page view:
 * - scroll: when the reader passes 25, 50, 75 and 100% of the page (where people drop off)
 * - time: how long the tab was actually visible, sent when they leave the page
 * - leave: the furthest point they reached before leaving
 */
export function Tracker() {
  const path = usePathname();
  useEffect(() => {
    const p = page(path);
    let visible = document.visibilityState === "visible" ? performance.now() : 0;
    let active = 0;
    let max = 0;
    let sent = false;
    const marks = new Set<number>();

    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const d = h <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / h) * 100));
      max = Math.max(max, d);
      for (const m of [25, 50, 75, 100]) if (max >= m && !marks.has(m)) { marks.add(m); track("scroll", { page: p, depth: `${m}%` }); }
    };
    const pause = () => { if (visible) { active += performance.now() - visible; visible = 0; } };
    const resume = () => { if (!visible) visible = performance.now(); };
    const leave = () => {
      if (sent) return;
      pause();
      sent = true;
      track("time", { page: p, time: bucket(active / 1000) });
      track("leave", { page: p, reached: `${Math.floor(max / 10) * 10}%` });
    };
    const onVis = () => (document.visibilityState === "hidden" ? (pause(), leave()) : resume());

    const t = window.setTimeout(onScroll, 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", leave);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", leave);
      leave(); // route change inside the app
    };
  }, [path]);
  return null;
}
