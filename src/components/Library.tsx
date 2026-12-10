"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteNav } from "./SiteNav";
import { useSession } from "./SessionProvider";
import { ComponentFrame } from "./ComponentFrame";
import { CATALOG, CATEGORIES, COMPONENT_COUNT, fileUrl, type ComponentEntry } from "@/lib/catalog";
import { LINKS } from "@/lib/links";
import { Copy, Heart, Logout, Search, Tick, User } from "./Icons";

const folder = (c: string) => c.toLowerCase();

function FileIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </svg>
  );
}

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {open ? <path d="M3 8V6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v1M3 8h18l-2 10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /> : <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />}
    </svg>
  );
}

export function Library({ slug }: { slug?: string }) {
  const { user, ready, signOut } = useSession();
  const current = CATALOG.find((c) => c.slug === slug) ?? CATALOG[0];
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(CATEGORIES.map((c) => [c, true])));
  const [saved, setSaved] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const storeKey = user ? `kinetic:saved:${user.provider}:${user.email ?? user.name}` : null;

  useEffect(() => {
    if (!storeKey) { setSaved([]); return; }
    try { setSaved(JSON.parse(localStorage.getItem(storeKey) || "[]")); } catch { setSaved([]); }
  }, [storeKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); search.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    return CATEGORIES.map((c) => ({ cat: c, items: CATALOG.filter((it) => it.category === c && (!term || it.name.toLowerCase().includes(term))) })).filter((g) => g.items.length);
  }, [q]);

  const copyHtml = async (it: ComponentEntry) => {
    try {
      const html = await (await fetch(fileUrl(it.slug))).text();
      await navigator.clipboard.writeText(html);
      setCopied(true);
      flash(`Copied ${it.name} HTML`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      flash("Couldn’t copy. Open the file instead.");
    }
  };

  const toggleSave = (it: ComponentEntry) => {
    if (!storeKey) { flash("Sign in to save components. Copying never needs an account."); return; }
    const next = saved.includes(it.slug) ? saved.filter((s) => s !== it.slug) : [...saved, it.slug];
    setSaved(next);
    localStorage.setItem(storeKey, JSON.stringify(next));
  };

  const isSaved = saved.includes(current.slug);
  const savedItems = CATALOG.filter((c) => saved.includes(c.slug));

  const fileLink = (it: ComponentEntry, label?: string) => (
    <Link key={it.slug} href={`/components/${it.slug}`} className={`lib-file ${it.slug === current.slug ? "on" : ""}`} aria-current={it.slug === current.slug ? "page" : undefined}>
      <FileIcon />
      <span className="truncate">{label ?? it.name}</span>
    </Link>
  );

  return (
    <div className="flex h-svh flex-col overflow-hidden bg-white">
      <div className="sky flex-none" style={{ backgroundPosition: "center -60px" }}>
        <SiteNav className="!h-[60px] !px-5" />
      </div>
      <div className="flex min-h-0 flex-1">
      <aside className="hidden w-[272px] flex-none flex-col border-r border-border md:flex">
        <label className="mx-3 mb-2 mt-3 flex h-9 flex-none items-center gap-2 rounded-[10px] bg-surface-2 px-3 text-text-3">
          <Search size={16} />
          <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter files" aria-label="Filter components" className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-text outline-none" />
          <span className="kc">⌘K</span>
        </label>
        <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4" aria-label="Components">
          <div className="lib-root"><FolderIcon open />components<span className="n">{COMPONENT_COUNT}</span></div>
          {savedItems.length > 0 && !q && (
            <div className="lib-group">
              <div className="lib-folder static"><Heart size={15} filled />saved<span className="n">{savedItems.length}</span></div>
              <div className="lib-files">{savedItems.map((it) => fileLink(it))}</div>
            </div>
          )}
          {groups.map((g) => (
            <div key={g.cat} className="lib-group">
              <button className="lib-folder" aria-expanded={open[g.cat] || !!q} onClick={() => setOpen((o) => ({ ...o, [g.cat]: !o[g.cat] }))}>
                <FolderIcon open={open[g.cat] || !!q} />{folder(g.cat)}<span className="n">{g.items.length}</span>
              </button>
              {(open[g.cat] || !!q) && <div className="lib-files">{g.items.map((it) => fileLink(it))}</div>}
            </div>
          ))}
          {groups.length === 0 && (
            <p className="px-2 pt-4 text-[13px] leading-[1.5] text-text-2">
              No file matches “{q}”. <a className="text-accent no-underline hover:underline" href={LINKS.request + encodeURIComponent(q.trim())} target="_blank" rel="noreferrer">Request it</a>
            </p>
          )}
        </nav>
        <div className="flex-none border-t border-border p-3">
          {!ready ? <div className="h-11" /> : user ? (
            <div className="flex h-11 items-center gap-2.5 rounded-xl px-2">
              <span className="flex h-8 w-8 flex-none items-center justify-center overflow-hidden rounded-full bg-surface-2 text-text-3">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                ) : <User />}
              </span>
              <div className="min-w-0 flex-1 text-[13px] leading-[1.3]">
                <div className="truncate font-medium">{user.name}</div>
                <div className="truncate text-text-3">{user.email ?? (user.provider === "google" ? "Google" : "GitHub")}</div>
              </div>
              <button className="acc-out" aria-label="Sign out" title="Sign out" onClick={signOut}><Logout /></button>
            </div>
          ) : (
            <div className="rounded-xl bg-surface-2 p-3">
              <div className="text-[13px] font-semibold leading-[1.3]">Sign in is optional</div>
              <p className="mt-0.5 text-[12.5px] leading-[1.4] text-text-2">Copy anything without an account. Sign in to save favourites.</p>
              <Link href="/signin" className="lib-btn mt-2.5 !flex !h-9 w-full justify-center !bg-white">Sign in</Link>
            </div>
          )}
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col bg-surface-2/40 p-3 md:p-5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-white">
        <div className="flex flex-none flex-wrap items-center gap-3 border-b border-border px-5 py-3">
          <div className="min-w-0 flex-1">
            <div className="mono text-[12px] text-text-3">components/{folder(current.category)}/</div>
            <h1 className="truncate text-[20px] font-semibold leading-[1.25] tracking-[-0.015em]">{current.name}</h1>
          </div>
          <button className={`lib-btn ${isSaved ? "on" : ""}`} aria-pressed={isSaved} onClick={() => toggleSave(current)}>
            <Heart size={16} filled={isSaved} />{isSaved ? "Saved" : "Save"}
          </button>
          <a className="lib-btn" href={`${LINKS.github}/blob/main/components/${current.slug}.html`} target="_blank" rel="noreferrer">View source</a>
          <button className="gb !h-9 !rounded-[10px] !px-3.5 !text-[14px]" onClick={() => copyHtml(current)}>
            {copied ? <Tick size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy HTML"}
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          <ComponentFrame entry={current} className="h-full min-h-[320px] w-full" />
        </div>
        </div>
        {/* phone: simple picker */}
        <div className="flex-none border-t border-border p-3 md:hidden">
          <select className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[14px]" value={current.slug} onChange={(e) => { window.location.href = `/components/${e.target.value}`; }} aria-label="Pick a component">
            {CATEGORIES.map((c) => (
              <optgroup key={c} label={c}>{CATALOG.filter((it) => it.category === c).map((it) => <option key={it.slug} value={it.slug}>{it.name}</option>)}</optgroup>
            ))}
          </select>
        </div>
      </main>
      </div>
      <div className={`toast ${toast ? "on" : ""}`} role="status"><Tick size={18} />{toast}</div>
    </div>
  );
}
