"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteNav } from "./SiteNav";
import { Tile } from "./Tile";
import { useSession } from "./SessionProvider";
import { CATALOG, CATEGORIES, COMPONENT_COUNT, countIn } from "@/lib/catalog";
import { LINKS } from "@/lib/links";
import { ArrowRight, CatIcon, Search } from "./Icons";

const slugOf = (c: string) => c.toLowerCase();

export function Browse() {
  const { user, ready } = useSession();
  const [cat, setCat] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const search = useRef<HTMLInputElement>(null);

  // ?c=buttons opens a category; keeps links shareable
  useEffect(() => {
    const c = (new URLSearchParams(window.location.search).get("c") ?? "").toLowerCase();
    const match = CATEGORIES.find((x) => slugOf(x) === c);
    if (match) setCat(match);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); search.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pick = (c: string | null) => {
    setCat(c);
    setQ("");
    const url = c ? `/components?c=${slugOf(c)}` : "/components";
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
  };

  const term = q.trim().toLowerCase();
  const results = useMemo(() => (term ? CATALOG.filter((c) => term.split(/\s+/).every((w) => `${c.name} ${c.category} ${c.tags ?? ""}`.toLowerCase().includes(w))) : []), [term]);

  return (
    <div className="min-h-svh bg-white">
      <div className="sticky top-0 z-20" style={{ background: "linear-gradient(180deg,#2b7bff,#1a6dff)" }}>
        <SiteNav className="!h-[60px] !px-5" />
      </div>
      <div className="flex">
        <aside className="sticky top-[60px] hidden h-[calc(100svh-60px)] w-[248px] flex-none flex-col border-r border-border md:flex">
          <label className="mx-3 mb-2 mt-3 flex h-9 flex-none items-center gap-2 rounded-[10px] bg-surface-2 px-3 text-text-3">
            <Search size={16} />
            <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search components" aria-label="Search components" className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-text outline-none" />
            <span className="kc">⌘K</span>
          </label>
          <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4" aria-label="Categories">
            <button className={`side-item ${!cat && !term ? "on" : ""}`} onClick={() => pick(null)}>
              <span className="flex-1 text-left">All components</span><span className="n">{COMPONENT_COUNT}</span>
            </button>
            <div className="px-2.5 pb-1.5 pt-4 text-[12px] font-medium text-text-3">Categories</div>
            {CATEGORIES.map((c) => (
              <button key={c} className={`side-item ${cat === c && !term ? "on" : ""}`} onClick={() => pick(c)}>
                <CatIcon cat={c} />
                <span className="flex-1 text-left">{c}</span>
                <span className="n">{countIn(c)}</span>
              </button>
            ))}
          </nav>
          <div className="flex-none border-t border-border p-3">
            {!ready ? <div className="h-11" /> : user ? (
              <div className="flex flex-col gap-2 px-1"><div className="px-1 text-[13px] leading-[1.4] text-text-2">Signed in as <span className="font-medium text-text">{user.name}</span>.</div><Link href="/library" className="lib-btn !flex !h-9 w-full justify-center">Open your library</Link></div>
            ) : (
              <div className="rounded-xl bg-surface-2 p-3">
                <div className="text-[13px] font-semibold leading-[1.3]">Sign in is optional</div>
                <p className="mt-0.5 text-[12.5px] leading-[1.4] text-text-2">Copy anything without an account. Sign in to save favourites.</p>
                <Link href="/signin" className="lib-btn mt-2.5 !flex !h-9 w-full justify-center !bg-white">Sign in</Link>
              </div>
            )}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-24 pt-6 md:px-8">
          {/* phone: search and categories as chips */}
          <label className="mb-3 flex h-10 items-center gap-2 rounded-[10px] bg-surface-2 px-3 text-text-3 md:hidden">
            <Search size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search components" aria-label="Search components" className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-text outline-none" />
          </label>
          <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:hidden">
            {[null, ...CATEGORIES].map((c) => (
              <button key={c ?? "all"} onClick={() => pick(c)} className={`chip ${cat === c ? "on" : ""}`}>{c ?? "All"}</button>
            ))}
          </div>

          {term ? (
            <Section title={`Results for “${q.trim()}”`} count={results.length}>
              {results.length ? <Grid items={results} /> : (
                <p className="text-[15px] text-text-2">Nothing matches. <a className="text-accent no-underline hover:underline" href={LINKS.request + encodeURIComponent(q.trim())} target="_blank" rel="noreferrer">Request it on GitHub</a></p>
              )}
            </Section>
          ) : cat ? (
            <Section title={cat} count={countIn(cat)}>
              <Grid items={CATALOG.filter((c) => c.category === cat)} />
            </Section>
          ) : (
            CATEGORIES.map((c) => {
              const items = CATALOG.filter((x) => x.category === c);
              return (
                <Section key={c} title={c} count={items.length} onAll={items.length > 4 ? () => pick(c) : undefined}>
                  <Grid items={items.slice(0, 4)} />
                </Section>
              );
            })
          )}
        </main>
      </div>
    </div>
  );
}

function Section({ title, count, onAll, children }: { title: string; count: number; onAll?: () => void; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <div className="mb-4 flex min-w-0 items-baseline gap-2">
        <h2 className="min-w-0 text-[18px] font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">{title}</h2>
        <span className="text-[14px] text-text-3">{count}</span>
        {onAll && (
          <button onClick={onAll} className="ml-auto flex items-center gap-1 text-[14px] text-text-2 hover:text-text">View all <ArrowRight size={14} /></button>
        )}
      </div>
      {children}
    </section>
  );
}

function Grid({ items }: { items: typeof CATALOG }) {
  return <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((it) => <Tile key={it.slug} entry={it} />)}</div>;
}
