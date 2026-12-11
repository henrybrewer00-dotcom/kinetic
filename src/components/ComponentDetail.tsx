"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SiteNav } from "./SiteNav";
import { Tile } from "./Tile";
import { ComponentFrame } from "./ComponentFrame";
import { useSession } from "./SessionProvider";
import { CATALOG, type ComponentEntry } from "@/lib/catalog";
import { LINKS } from "@/lib/links";
import { ArrowLeft, Copy, Heart, Tick } from "./Icons";
import { agentPrompt, copyText, getSource, trackCopy } from "@/lib/copy";

export function ComponentDetail({ slug }: { slug: string }) {
  const entry = CATALOG.find((c) => c.slug === slug) as ComponentEntry;
  const { user } = useSession();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [replay, setReplay] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const storeKey = user ? `kinetic:saved:${user.provider}:${user.email ?? user.name}` : null;

  useEffect(() => {
    if (!storeKey) { setSaved([]); return; }
    try { setSaved(JSON.parse(localStorage.getItem(storeKey) || "[]")); } catch { setSaved([]); }
  }, [storeKey]);

  const flash = (m: string) => {
    setToast(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const [copiedAgent, setCopiedAgent] = useState(false);
  useEffect(() => { getSource(entry.slug).catch(() => {}); }, [entry.slug]);

  const copy = async () => {
    if (await copyText(getSource(entry.slug))) {
      setCopied(true);
      flash(`Copied ${entry.name}`);
      trackCopy(entry.slug, "html", "page");
      window.setTimeout(() => setCopied(false), 1600);
    } else flash("Couldn’t copy. Use View source instead.");
  };

  const copyAgent = async () => {
    if (await copyText(getSource(entry.slug).then((h) => agentPrompt(entry, h)))) {
      setCopiedAgent(true);
      flash("Copied. Paste it into Claude Code, Cursor or Codex.");
      trackCopy(entry.slug, "agent", "page");
      window.setTimeout(() => setCopiedAgent(false), 1600);
    } else flash("Couldn’t copy. Use View source instead.");
  };

  const isSaved = saved.includes(entry.slug);
  const toggleSave = () => {
    if (!storeKey) { flash("Sign in to save. Copying never needs an account."); return; }
    const next = isSaved ? saved.filter((s) => s !== entry.slug) : [...saved, entry.slug];
    setSaved(next);
    localStorage.setItem(storeKey, JSON.stringify(next));
  };

  const related = CATALOG.filter((c) => c.category === entry.category && c.slug !== entry.slug);
  const more = related.length >= 3 ? related : [...related, ...CATALOG.filter((c) => c.category !== entry.category)].slice(0, 6);
  const catLink = `/components?c=${entry.category.toLowerCase()}`;

  return (
    <div className="min-h-svh bg-white">
      <div className="sticky top-0 z-20" style={{ background: "linear-gradient(180deg,#2b7bff,#1a6dff)" }}>
        <SiteNav className="!h-[60px] !px-5" />
      </div>

      <main className="mx-auto max-w-[1280px] px-4 pb-24 pt-6 md:px-8">
        <nav className="flex items-center gap-1.5 text-[14px] text-text-3" aria-label="Breadcrumb">
          <Link href="/components" className="flex items-center gap-1 text-text-2 no-underline hover:text-text"><ArrowLeft size={14} />Components</Link>
          <span>/</span>
          <Link href={catLink} className="text-text-2 no-underline hover:text-text">{entry.category}</Link>
        </nav>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="disp min-w-0 flex-1 text-[28px] font-medium leading-[1.15] tracking-[-0.02em] md:text-[34px]">{entry.name}</h1>
          <button className={`lib-btn ${isSaved ? "on" : ""}`} aria-pressed={isSaved} onClick={toggleSave}>
            <Heart size={16} filled={isSaved} />{isSaved ? "Saved" : "Save"}
          </button>
          <a className="lib-btn" href={`${LINKS.github}/blob/main/components/${entry.slug}.html`} target="_blank" rel="noreferrer">View source</a>
          <button className="lib-btn" onClick={copy} aria-label={copied ? `Copied ${entry.name}` : `Copy HTML for ${entry.name}`}>
            {copied ? <Tick size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy HTML"}
          </button>
          <button className="gb !h-9 !rounded-[10px] !px-3.5 !text-[14px]" onClick={copyAgent} aria-label={copiedAgent ? "Copied prompt for your agent" : `Copy ${entry.name} as a prompt for your coding agent`}>
            {copiedAgent ? <Tick size={16} /> : <Copy size={16} />}{copiedAgent ? "Copied" : "Copy for agent"}
          </button>
        </div>

        <div className="detail-stage relative mt-5">
          <ComponentFrame key={replay} entry={entry} maxScale={1.35} className="h-[62svh] min-h-[380px] w-full" />
          <button className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-[13px] text-text-2 shadow-sm hover:text-text" onClick={() => setReplay((n) => n + 1)}>Replay</button>
        </div>
        <p className="mt-3 text-[14px] text-text-3">Interact with it above. Copy for agent gives Claude Code, Cursor or Codex the full file and instructions to fit it into your project.</p>

        <section className="mt-14">
          <div className="mb-4 flex items-baseline gap-2">
            <h2 className="text-[18px] font-semibold tracking-[-0.01em]">{related.length >= 3 ? `More in ${entry.category}` : "More components"}</h2>
            <Link href={catLink} className="ml-auto text-[14px] text-text-2 no-underline hover:text-text">View all</Link>
          </div>
          <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {more.slice(0, 6).map((c) => <Tile key={c.slug} entry={c} />)}
          </div>
        </section>
      </main>
      <div className={`toast ${toast ? "on" : ""}`} role="status"><Tick size={18} />{toast}</div>
    </div>
  );
}
