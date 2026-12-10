"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SiteNav } from "./SiteNav";
import { useSession } from "./SessionProvider";
import { useCopy } from "./CopyButton";
import { HoldToConfirm } from "./HoldToConfirm";
import { OdometerPricing, OtpInput, ToggleTiles } from "./Demos";
import { FeedbackMini, InviteMini, UsageMini } from "./Previews";
import { ArrowDown, CatIcon, ClaudeMark, Copy, CursorMark, Fire, Heart, Home, Logo, Logout, NewReleases, Search, Star, Tick, User } from "./Icons";

const CATS: [string, number][] = [["Buttons", 4], ["Inputs", 12], ["Data", 9], ["Overlays", 6], ["Feedback", 4], ["Navigation", 4]];
const TOTAL = 39;

type Item = { id: string; name: string; cat: string; kw: string; lines: number; stars: number; group: "new" | "trending"; star0?: boolean; fav0?: boolean; preview: React.ReactNode };

const scaled = (node: React.ReactNode, w: number, s: number) => (
  <div style={{ width: w, transform: `scale(${s})`, flex: "none" }}>{node}</div>
);

const ITEMS: Item[] = [
  { id: "invite-modal", name: "Invite modal", cat: "Overlays", kw: "invite teammates modal email team send", lines: 268, stars: 412, group: "new", preview: scaled(<InviteMini />, 232, 1) },
  { id: "usage-meter", name: "Plan usage meter", cat: "Data", kw: "plan usage meter chart bars limit billing", lines: 214, stars: 688, group: "new", preview: scaled(<UsageMini />, 232, 1) },
  { id: "feedback-widget", name: "Feedback widget", cat: "Feedback", kw: "feedback widget rating survey comment", lines: 176, stars: 903, group: "new", preview: scaled(<FeedbackMini />, 232, 1) },
  { id: "hold-to-confirm", name: "Hold to confirm", cat: "Buttons", kw: "hold to confirm delete destructive button danger", lines: 142, stars: 2184, group: "trending", star0: true, fav0: true, preview: <div className="flex flex-col items-center gap-3"><HoldToConfirm /><span className="text-[12px] text-text-3">Removes acme-web and 214 deployments</span></div> },
  { id: "odometer-pricing", name: "Odometer pricing", cat: "Data", kw: "odometer pricing toggle monthly yearly price number", lines: 118, stars: 1276, group: "trending", star0: true, preview: <OdometerPricing small /> },
  { id: "otp-input", name: "OTP code input", cat: "Inputs", kw: "otp code input verification 2fa pin", lines: 96, stars: 1430, group: "trending", star0: true, fav0: true, preview: <OtpInput title="Enter verification code" hint="Click and type 482913" small /> },
  { id: "toggles", name: "Toggles with personality", cat: "Inputs", kw: "toggles switch personality dark mode notifications sounds", lines: 154, stars: 1109, group: "trending", preview: <div className="w-[520px] flex-none scale-[.5]"><ToggleTiles /></div> },
];

type View = "all" | "trending" | "new" | "fav" | "starred";

function AgentRow({ name, icon, on, toggle }: { name: string; icon: React.ReactNode; on: boolean; toggle: () => void }) {
  return (
    <div className={`ag ${on ? "on" : ""}`}>
      <span className="ag-tile">{icon}<i className="ag-dot" /></span>
      <span className="min-w-0 flex-1 text-[14px] font-medium leading-5">{name}</span>
      <button className="mini-sw" role="switch" aria-checked={on} aria-label={`Toggle ${name} MCP`} onClick={toggle}>
        <span><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.2 5.2 4.2 7.1 7.9 3" /></svg></span>
      </button>
    </div>
  );
}

function InstallCopy() {
  const { ok, copy } = useCopy("npx kinetic-mcp");
  return (
    <div className="ag-ft">
      <span className="mono text-[11.5px] text-text-2">npx kinetic-mcp</span>
      <button className="cpb !h-6 !w-6 !rounded-md" aria-label="Copy install command" onClick={copy}>{ok ? <Tick size={14} /> : <Copy size={14} />}</button>
    </div>
  );
}

export function Library() {
  const { user, ready, signOut } = useSession();
  const [view, setView] = useState<View>("all");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [byStars, setByStars] = useState(true);
  const [starred, setStarred] = useState(() => new Set(ITEMS.filter((i) => i.star0).map((i) => i.id)));
  const [favs, setFavs] = useState(() => new Set(ITEMS.filter((i) => i.fav0).map((i) => i.id)));
  const [agents, setAgents] = useState({ claude: true, cursor: false });
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [req, setReq] = useState("");
  const [requested, setRequested] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cat");
    const hit = c && CATS.find(([n]) => n.toLowerCase() === c.toLowerCase());
    if (hit) setCat(hit[0]);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); search.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    const t = timers.current;
    return () => { window.removeEventListener("keydown", onKey); t.forEach(window.clearTimeout); };
  }, []);

  const toggleIn = (set: Set<string>, id: string) => {
    const n = new Set(set);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  };
  const count = (it: Item) => it.stars - (it.star0 ? 1 : 0) + (starred.has(it.id) ? 1 : 0);

  const copyPrompt = (it: Item) => {
    navigator.clipboard?.writeText(`Use the kinetic MCP to add ${it.id}`).catch(() => {});
    setCopied(it.id);
    setToast(`Copied prompt for ${it.name}`);
    timers.current.push(window.setTimeout(() => setCopied(null), 1600), window.setTimeout(() => setToast(null), 2200));
  };

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = ITEMS.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (term && !`${it.name} ${it.kw}`.toLowerCase().includes(term)) return false;
      if (view === "trending") return it.group === "trending";
      if (view === "new") return it.group === "new";
      if (view === "fav") return favs.has(it.id);
      if (view === "starred") return starred.has(it.id);
      return true;
    });
    const n = (it: Item) => it.stars - (it.star0 ? 1 : 0) + (starred.has(it.id) ? 1 : 0);
    return list.sort((a, b) => (byStars ? n(b) - n(a) : a.name.localeCompare(b.name)));
  }, [q, cat, view, favs, starred, byStars]);

  const groups = [
    { key: "new", title: "New this week", sub: "Shipped since Monday", items: visible.filter((i) => i.group === "new") },
    { key: "trending", title: "Trending", sub: "Most copied by agents this week", items: visible.filter((i) => i.group === "trending") },
  ].filter((g) => g.items.length);

  const navBtn = (v: View, label: string, icon: React.ReactNode, n?: number) => (
    <button className={`sn ${view === v ? "on" : ""}`} onClick={() => setView(v)}>{icon}{label}{n !== undefined && <span className="n">{n}</span>}</button>
  );

  return (
    <div className="flex h-svh overflow-hidden bg-white">
      <aside className="hidden w-[248px] flex-none flex-col overflow-y-auto border-r border-border px-3 pb-0 pt-4 md:flex">
        <Link href="/" className="flex h-10 items-center gap-[9px] px-2.5 text-text no-underline"><Logo size={22} /><span className="disp text-[17px] font-semibold leading-none">kinetic</span></Link>
        <div className="mt-3.5">
          {navBtn("all", "Discover", <Home />)}
          {navBtn("trending", "Trending", <Fire />)}
          {navBtn("new", "New this week", <NewReleases />, ITEMS.filter((i) => i.group === "new").length)}
          {navBtn("fav", "Favourites", <Heart size={18} />, favs.size)}
          {navBtn("starred", "Starred", <Star size={18} />, starred.size)}
        </div>
        <div className="sh">Categories</div>
        <div>
          {CATS.map(([c, n]) => (
            <button key={c} className={`sn ${cat === c ? "on" : ""}`} onClick={() => setCat(cat === c ? "all" : c)}>
              <span className="flex h-5 w-5 flex-none items-center justify-center [&_svg]:h-[17px] [&_svg]:w-[17px] [&_svg]:!text-text"><CatIcon cat={c} /></span>{c}<span className="n">{n}</span>
            </button>
          ))}
        </div>
        <div className="sh flex items-center justify-between"><span>Agents</span><Link href="/mcp" className="text-accent no-underline">Setup</Link></div>
        <div className="agc">
          <AgentRow name="Claude Code" icon={<ClaudeMark size={18} />} on={agents.claude} toggle={() => setAgents((a) => ({ ...a, claude: !a.claude }))} />
          <AgentRow name="Cursor" icon={<CursorMark size={17} />} on={agents.cursor} toggle={() => setAgents((a) => ({ ...a, cursor: !a.cursor }))} />
          <InstallCopy />
        </div>
        <div className="-mx-3 mt-auto border-t border-border px-3 pb-3 pt-2.5">
          {!ready ? <div className="h-[84px]" /> : user ? (
            <div className="flex h-10 items-center gap-2.5 pl-2.5">
              <span className="flex h-7 w-7 flex-none items-center justify-center overflow-hidden rounded-full bg-[#ececec] text-[#8a8a8a] shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)]">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                ) : <User />}
              </span>
              <div className="min-w-0 flex-1 text-[13px] leading-[1.3]">
                <div className="truncate font-medium">{user.name}</div>
                <div className="truncate text-text-3">{user.email ?? `with ${user.provider === "google" ? "Google" : "GitHub"}`}</div>
              </div>
              <button className="acc-out" aria-label="Sign out" title="Sign out" onClick={signOut}><Logout /></button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 pt-0.5">
              <p className="px-2.5 text-[13px] leading-[1.45] text-text-2">Sign in to keep your stars and favourites on every device.</p>
              <Link href="/signin" className="acc-in">Sign in</Link>
            </div>
          )}
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex-1 overflow-auto px-4 pb-12 pt-4 md:px-7">
          <section className="relative flex h-[216px] flex-col items-center justify-center gap-[18px] rounded-3xl pt-7 text-white" style={{ background: "#8db8ea var(--sky-img) center 35% / cover no-repeat" }}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[84px] rounded-t-3xl bg-gradient-to-b from-[rgba(38,108,196,.55)] to-transparent" />
            <SiteNav minimal className="!absolute !inset-x-1 !top-0 !h-14 !px-3 md:!px-3" />
            <h1 className="disp relative px-4 text-center text-[26px] font-medium leading-[1.1] tracking-[-0.025em] md:text-[30px]">Find your next component</h1>
            <label className="relative flex h-[52px] w-[calc(100%-32px)] max-w-[560px] items-center gap-2.5 rounded-2xl bg-white pl-4 pr-2.5 text-text-3 shadow-[0_1px_2px_rgba(10,40,90,.1),0_8px_20px_-10px_rgba(10,40,90,.25)]">
              <Search size={20} className="text-text-2" />
              <input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${TOTAL} components, like “confirm” or “date”`} aria-label="Search components" className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-text outline-none" />
              <span className="hidden gap-1 sm:flex"><span className="kc">⌘</span><span className="kc">K</span></span>
            </label>
          </section>

          <div className="mt-5 flex flex-wrap items-center gap-1.5">
            <button className={`chip ${cat === "all" ? "on" : ""}`} onClick={() => setCat("all")}><CatIcon cat="all" />All<span className="cn">{TOTAL}</span></button>
            {CATS.map(([c, n]) => (
              <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(cat === c ? "all" : c)}><CatIcon cat={c} />{c}<span className="cn">{n}</span></button>
            ))}
            <span className="ml-auto flex items-center gap-1.5 text-[13px] text-text-2">
              Sort
              <button className="ib font-medium text-text" onClick={() => setByStars((s) => !s)}>{byStars ? "Most starred" : "A–Z"}<ArrowDown /></button>
            </span>
          </div>

          {visible.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-[15px] text-text-2">Nothing matches that yet.</p>
              {requested ? (
                <p className="mt-3.5 text-[14px] text-text-2">Thanks. It’s on the request board, and we’ll email you when it ships.</p>
              ) : asking ? (
                // TODO: send the request to a backend; it is only acknowledged locally.
                <form className="em-f mt-4 flex justify-center gap-2" onSubmit={(e) => { e.preventDefault(); if (req.trim()) setRequested(true); }}>
                  <input autoFocus value={req} onChange={(e) => setReq(e.target.value)} placeholder="What should it do?" aria-label="What should it do?" />
                  <button type="submit" className="gb !h-10">Send request</button>
                </form>
              ) : (
                <p className="mt-1.5 text-[15px]"><button className="cursor-pointer border-0 bg-transparent p-0 text-accent hover:underline" onClick={() => { setAsking(true); setReq(q); }}>Request it</button></p>
              )}
            </div>
          )}

          {groups.map((g, gi) => (
            <section key={g.key} className={gi ? "mt-9" : "mt-7"}>
              <div className="mb-3.5 flex items-baseline gap-2.5">
                <h2 className="text-[18px] font-semibold leading-[1.2] tracking-[-0.015em]">{g.title}</h2>
                <span className="text-[13px] text-text-3">{g.sub}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {g.items.map((it) => {
                  const s = starred.has(it.id);
                  const f = favs.has(it.id);
                  return (
                    <div key={it.id} className="lc">
                      <div className="pv">{it.preview}</div>
                      <div className="lf">
                        <div className="min-w-0 flex-1">
                          <div className="nm">{it.name}</div>
                          <div className="cg">{it.cat} · {it.lines} lines</div>
                        </div>
                        <button className={`ib star ${s ? "on" : ""}`} aria-pressed={s} aria-label="Star" onClick={() => setStarred((x) => toggleIn(x, it.id))}>
                          <span className="o"><Star /></span><span className="f"><Star filled /></span>
                          <span>{count(it).toLocaleString("en-US")}</span>
                        </button>
                        <button className={`ib fav ${f ? "on" : ""}`} aria-pressed={f} aria-label="Favourite" onClick={() => setFavs((x) => toggleIn(x, it.id))}>
                          <span className="o"><Heart /></span><span className="f"><Heart filled /></span>
                        </button>
                        <button className={`ib cpy ${copied === it.id ? "on" : ""}`} aria-label="Copy prompt" onClick={() => copyPrompt(it)}>
                          {copied === it.id ? <Tick size={16} /> : <Copy size={16} />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        <div className={`toast ${toast ? "on" : ""}`} role="status"><Tick size={18} />{toast}</div>
      </main>
    </div>
  );
}
