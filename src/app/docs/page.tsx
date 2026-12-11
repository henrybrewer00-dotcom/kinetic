"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { CopyButton } from "@/components/CopyButton";
import { Code } from "@/components/Code";
import { Github, Search } from "@/components/Icons";
import { LINKS, MCP_CMD } from "@/lib/links";
import { CATALOG, COMPONENT_COUNT, CATEGORIES, countIn, bySlug } from "@/lib/catalog";
import { ComponentFrame } from "@/components/ComponentFrame";

type Doc = "intro" | "install" | "theming" | "a11y";

const TOC: Record<Doc, [string, string][]> = {
  install: [["sec-copy", "Copy the file"], ["sec-mcp", "Or let your agent add it"], ["sec-use", "Use it"], ["sec-port", "Use it in React"]],
  intro: [["sec-what", "What you get"], ["sec-req", "Requirements"]],
  theming: [["sec-tokens", "Change the colours"], ["sec-theme-agent", "Let your agent do it"], ["sec-dark", "Dark mode"]],
  a11y: [["sec-support", "What’s covered"], ["sec-testing", "Found a gap?"]],
};

const CATS = CATEGORIES.map((c) => [c, countIn(c)] as const);

const DOC_TITLES: Record<Doc, string> = { intro: "Introduction", install: "Installation", theming: "Theming", a11y: "Accessibility" };

/** What the docs search looks through: every section, plus the MCP page and each component. */
type Hit = { label: string; where: string; doc?: Doc; id?: string; href?: string; words: string };
const DOC_INDEX: Hit[] = [
  ...(Object.keys(TOC) as Doc[]).flatMap((d) => [
    { label: DOC_TITLES[d], where: "Docs", doc: d, words: DOC_TITLES[d] },
    ...TOC[d].map(([id, label]) => ({ label, where: DOC_TITLES[d], doc: d, id, words: `${label} ${DOC_TITLES[d]}` })),
  ]),
  { label: "MCP server", where: "Claude Code, Cursor, Codex, Zed", href: "/mcp", words: "mcp server agent claude code cursor codex zed install setup npx" },
  { label: "Changelog", where: "What shipped", href: "/changelog", words: "changelog new updates release" },
  ...CATALOG.map((c) => ({ label: c.name, where: c.category, href: `/components/${c.slug}`, words: `${c.name} ${c.category} ${c.tags ?? ""}` })),
];
const EXTRA: Partial<Record<Doc, string>> = {
  install: "install copy html download npx add file",
  intro: "about what license mit free requirements browser node",
  theming: "theme theming colour color colors tokens css brand dark mode",
  a11y: "accessibility a11y reduced motion keyboard screen reader",
};
function searchDocs(q: string): Hit[] {
  const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.length) return [];
  return DOC_INDEX.map((h) => {
    const hay = `${h.words} ${h.doc && !h.id ? EXTRA[h.doc] ?? "" : ""}`.toLowerCase();
    let sc = 0;
    for (const w of words) { if (h.label.toLowerCase().includes(w)) sc += 3; else if (hay.includes(w)) sc += 1; else return [0, h] as const; }
    return [sc + (h.href ? 0 : 0.5), h] as const;
  }).filter(([sc]) => sc > 0).sort((a, b) => b[0] - a[0]).slice(0, 7).map(([, h]) => h);
}

const Block = ({ src, copy }: { src: string; copy?: string }) => (
  <div className="cb">
    <Code src={src} />
    {copy !== "" && <CopyButton text={copy ?? src.replace(/^\$ /, "").split("\n")[0]} />}
  </div>
);

const Eyebrow = () => <div className="text-[14px] text-text-3">Getting started</div>;
const H1 = ({ children }: { children: string }) => <h1 className="disp mt-2 text-[38px] font-medium leading-[1.1]">{children}</h1>;
const Lead = ({ children }: { children: React.ReactNode }) => <p style={{ fontSize: 18 }}>{children}</p>;

export default function DocsPage() {
  const [doc, setDoc] = useState<Doc>("install");
  const [tocOn, setTocOn] = useState<string | null>(null);
  const go = (d: Doc) => { setDoc(d); setTocOn(null); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const toc = TOC[doc];
  const activeToc = tocOn ?? toc[0][0];
  const lockUntil = useRef(0);
  const tocBox = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ top: 0, height: 0 });
  const [progress, setProgress] = useState(0);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [qOpen, setQOpen] = useState(false);
  const searchBox = useRef<HTMLInputElement>(null);
  const hits = searchDocs(q);
  const [jump, setJump] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchBox.current?.focus(); searchBox.current?.select(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // after switching page from a search result, scroll to the section
  useEffect(() => {
    if (!jump) return;
    const t = window.setTimeout(() => { document.getElementById(jump)?.scrollIntoView({ behavior: "smooth", block: "start" }); setJump(null); }, 60);
    return () => window.clearTimeout(t);
  }, [jump, doc]);

  const openHit = (h: Hit) => {
    setQOpen(false); setQ("");
    if (h.href) { window.location.href = h.href; return; }
    if (h.doc) { setDoc(h.doc); setTocOn(h.id ?? null); if (h.id) { lockUntil.current = Date.now() + 900; setJump(h.id); } else window.scrollTo({ top: 0, behavior: "smooth" }); }
  };

  // follow the reader: the section whose heading has passed the top third of the screen is "current"
  useEffect(() => {
    const onScroll = () => {
      const ids = TOC[doc].map(([id]) => id);
      const line = window.innerHeight * 0.32;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) current = ids[ids.length - 1];
      if (Date.now() > lockUntil.current) setTocOn(current);
      const art = document.querySelector("article.ar");
      if (art) {
        const r = art.getBoundingClientRect();
        setProgress(Math.min(1, Math.max(0, (line - r.top) / Math.max(1, r.height - line))));
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [doc]);

  // slide the marker to the active link
  useEffect(() => {
    const a = tocBox.current?.querySelector<HTMLElement>(`a[data-id="${activeToc}"]`);
    if (a) setBar({ top: a.offsetTop, height: a.offsetHeight });
  }, [activeToc, doc]);

  // light up numbered steps up to the current one
  useEffect(() => {
    const idx = toc.findIndex(([id]) => id === activeToc);
    toc.forEach(([id], i) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle("done", i < idx);
      el.classList.toggle("now", i === idx);
    });
  }, [activeToc, toc]);

  const Pager = ({ prev, next }: { prev?: [Doc, string]; next?: [Doc | "library", string] }) => (
    <div className="pager">
      {prev ? (
        <button className="dn" onClick={() => go(prev[0])}><span>Previous</span><span>{prev[1]}</span></button>
      ) : <span />}
      {next && next[0] === "library" ? (
        <Link className="dn flex flex-col !items-end gap-0.5 rounded-2xl border border-border px-[18px] py-4 !h-auto" href="/components"><span className="text-[13px] text-text-3">Next</span><span className="font-medium text-text">{next[1]}</span></Link>
      ) : next ? (
        <button className="dn !items-end" onClick={() => go(next[0] as Doc)}><span>Next</span><span>{next[1]}</span></button>
      ) : null}
    </div>
  );

  const navItem = (id: Doc, label: string) => {
    const on = id === "install" ? doc === "install" : doc === id;
    return <button className={`dn ${on ? "on" : ""}`} onClick={() => go(id)}>{label}</button>;
  };

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky" style={{ backgroundPosition: "center -520px" }}>
        <SiteNav />
        <div className="relative z-[1] flex flex-col items-center gap-6 px-6 pb-[120px] pt-10 text-center">
          <div>
            <h1 className="disp text-[40px] font-medium leading-[1.05] text-white md:text-[48px]">Docs</h1>
            <p className="mt-3 text-[17px] text-white/90">Set up Kinetic, connect your agent and make the components yours.</p>
          </div>
          <div className="relative w-full max-w-[400px] text-left">
            <label className="flex h-12 w-full items-center gap-2.5 rounded-[14px] bg-white pl-4 pr-2.5 text-text-3 shadow-[0_1px_2px_rgba(10,40,90,.1),0_8px_20px_-10px_rgba(10,40,90,.25)]">
              <Search size={18} className="text-text-2" />
              <input
                ref={searchBox}
                value={q}
                onChange={(e) => { setQ(e.target.value); setSel(0); setQOpen(true); }}
                onFocus={() => setQOpen(true)}
                onBlur={() => window.setTimeout(() => setQOpen(false), 120)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setSel((i) => Math.min(i + 1, hits.length - 1)); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setSel((i) => Math.max(i - 1, 0)); }
                  else if (e.key === "Enter" && hits[sel]) { e.preventDefault(); openHit(hits[sel]); searchBox.current?.blur(); }
                  else if (e.key === "Escape") { setQOpen(false); searchBox.current?.blur(); }
                }}
                role="combobox"
                aria-expanded={qOpen && !!q.trim()}
                aria-controls="doc-results"
                aria-activedescendant={qOpen && hits[sel] ? `doc-hit-${sel}` : undefined}
                aria-label="Search the docs"
                placeholder="Search the docs"
                className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-text outline-none"
              />
              <span className="flex gap-1" aria-hidden="true"><span className="kc">⌘</span><span className="kc">K</span></span>
            </label>
            {qOpen && q.trim() && (
              <div id="doc-results" role="listbox" className="absolute inset-x-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-[14px] bg-white p-1.5 text-text shadow-[0_1px_2px_rgba(10,40,90,.1),0_14px_32px_-12px_rgba(10,40,90,.35)]">
                {hits.length ? hits.map((h, i) => (
                  <button
                    key={h.label + h.where}
                    id={`doc-hit-${i}`}
                    role="option"
                    aria-selected={i === sel}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setSel(i)}
                    onClick={() => openHit(h)}
                    className={`flex w-full items-baseline justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left text-[14.5px] ${i === sel ? "bg-surface-2" : ""}`}
                  >
                    <span className="min-w-0 truncate font-medium">{h.label}</span>
                    <span className="flex-none text-[13px] text-text-3">{h.where}</span>
                  </button>
                )) : <div className="px-3 py-2.5 text-[14.5px] text-text-2" role="status">No matches for “{q.trim()}”</div>}
              </div>
            )}
          </div>
        </div>
        <div className="sky-fade" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 px-6 pb-24 pt-2 lg:grid-cols-[240px_minmax(0,1fr)_200px] lg:gap-16 lg:px-16">
        <aside className="lg:sticky lg:top-6">
          <div className="dn-h">Getting started</div>
          {navItem("intro", "Introduction")}
          {navItem("install", "Installation")}
          <Link className="dn" href="/mcp">MCP server</Link>
          {navItem("theming", "Theming")}
          {navItem("a11y", "Accessibility")}
          <div className="dn-h" style={{ marginTop: 28 }}>Components</div>
          {CATS.map(([c, n]) => (
            <Link key={c} className="dn" href={`/components?c=${c.toLowerCase()}`}>{c}<span className="n">{n}</span></Link>
          ))}
        </aside>

        <article className="ar min-w-0 max-w-[720px]">
          {doc === "install" && (
            <>
              <Eyebrow /><H1>Installation</H1>
              <Lead>There’s nothing to install. Each component is one HTML file with its CSS and JS inside, so you own it: read it, change it, delete what you don’t need.</Lead>
              <div className="st-n" id="sec-copy"><i>1</i><h2>Copy the file</h2></div>
              <p>Open any component and press <b>Copy HTML</b>. No account needed. Every file is also in the <a href={`${LINKS.github}/tree/main/components`} target="_blank" rel="noreferrer" className="text-accent no-underline">GitHub repo</a>.</p>
              <div className="st-n" id="sec-mcp"><i>2</i><h2>Or let your agent add it</h2></div>
              <p>Connect the MCP once and Claude Code can search and add every component for you. Other agents are on the <Link href="/mcp" className="text-accent no-underline">MCP page</Link>.</p>
              <Block src={`$ ${MCP_CMD}`} />
              <p>Then ask in plain words, like “add a hold to delete button”. The file lands in <code>kinetic/</code>.</p>
              <div className="st-n" id="sec-use"><i>3</i><h2>Use it</h2></div>
              <p>Open the file in a browser and it works. To put it in a page, paste its markup, styles and script where you need them. Try the one below, it’s the real file.</p>
              <div className="mt-[18px] overflow-hidden rounded-[20px] border border-border">
                <ComponentFrame entry={bySlug("hold-to-confirm-button")!} zoom={2.6} className="m-1.5 h-[170px] rounded-[15px]" />
              </div>
              <h2 id="sec-port">Use it in React</h2>
              <p>Ask your agent to turn the file into a component for your stack. It has the full source, so it keeps the motion as is.</p>
              <Block src="Turn kinetic/hold-to-confirm-button.html into a React component called HoldToConfirm." copy="Turn kinetic/hold-to-confirm-button.html into a React component called HoldToConfirm." />
              <div className="pager">
                <button className="dn" onClick={() => go("intro")}><span>Previous</span><span>Introduction</span></button>
                <Link href="/mcp" className="dn !h-auto flex-col !items-end gap-0.5 rounded-2xl border border-border px-[18px] py-4"><span className="text-[13px] text-text-3">Next</span><span className="font-medium text-text">MCP server</span></Link>
              </div>
            </>
          )}
          {doc === "intro" && (
            <>
              <Eyebrow /><H1>Introduction</H1>
              <Lead>Kinetic is {COMPONENT_COUNT} animated UI components, one HTML file each. They’re free and MIT licensed, and they don’t depend on any framework.</Lead>
              <h2 id="sec-what">What you get</h2>
              <div className="mt-3.5 border-t border-border">
                {[["One file per component", "No package to update and no wrapper API to learn. Change anything."], ["Motion that means something", "Holds fill, prices roll and buttons morph to show what just happened."], ["An MCP server", "Claude Code, Cursor, Codex and Zed can search and add components for you."], ["No account", "Copy anything without signing up. Sign in only to save favourites."]].map(([a, b]) => (
                  <div key={a} className="pr two"><b>{a}</b><span>{b}</span></div>
                ))}
              </div>
              <h2 id="sec-req">Requirements</h2>
              <div className="mt-3.5 border-t border-border">
                {[["browser", "Any current Chrome, Safari, Firefox or Edge", "—"], ["node", "Only for the MCP server", "18 or newer"]].map(([a, b, c]) => (
                  <div key={a} className="pr"><b>{a}</b><span>{b}</span><em>{c}</em></div>
                ))}
              </div>
              <Pager next={["install", "Installation"]} />
            </>
          )}
          {doc === "theming" && (
            <>
              <Eyebrow /><H1>Theming</H1>
              <Lead>Colours, fonts and corners are plain CSS inside each file’s style tag, so you change them the same way you’d change your own CSS.</Lead>
              <h2 id="sec-tokens">Change the colours</h2>
              <p>Find the colour in the <code>&lt;style&gt;</code> block and swap it for yours. Most components use a handful of colours, so it’s a few lines.</p>
              <h2 id="sec-theme-agent">Let your agent do it</h2>
              <p>If your project has a theme, ask your agent to match it when it adds the file.</p>
              <Block src="Add the otp-code-input component from Kinetic and match my brand colours." copy="" />
              <h2 id="sec-dark">Dark mode</h2>
              <p>Components are designed on light backgrounds. For dark mode, add a <code>prefers-color-scheme: dark</code> block with your surface and text colours, or ask your agent to.</p>
              <Pager prev={["install", "Installation"]} next={["a11y", "Accessibility"]} />
            </>
          )}
          {doc === "a11y" && (
            <>
              <Eyebrow /><H1>Accessibility</H1>
              <Lead>Motion is the point of Kinetic, so every component has to work without it too.</Lead>
              <h2 id="sec-support">What’s covered</h2>
              <div className="mt-3.5 border-t border-border">
                {[["Reduced motion", "With prefers-reduced-motion on, animations stop and jump to their end state."], ["Real controls", "Buttons and inputs are real button and input elements, so Tab, Enter and Space work."], ["Hold to confirm", "Holding Enter or Space works the same as a long press."]].map(([a, b]) => (
                  <div key={a} className="pr two"><b>{a}</b><span>{b}</span></div>
                ))}
              </div>
              <h2 id="sec-testing">Found a gap?</h2>
              <p>Accessibility is checked by hand as components are added, so some gaps will slip through. Found one? <a href={`${LINKS.github}/issues/new`} target="_blank" rel="noreferrer" className="text-accent no-underline">Open an issue</a> or make a PR.</p>
              <Pager prev={["theming", "Theming"]} next={["library", "Browse components"]} />
            </>
          )}
        </article>

        <aside className="tc hidden lg:sticky lg:top-6 lg:block">
          <div className="mb-2.5 text-[13px] text-text-3">On this page</div>
          <div ref={tocBox} className="tc-list">
            <span className="tc-bar" style={{ transform: `translateY(${bar.top}px)`, height: bar.height }} />
            {toc.map(([id, label]) => (
              <a
                key={id}
                data-id={id}
                href={`#${id}`}
                className={activeToc === id ? "on" : ""}
                onClick={(e) => { e.preventDefault(); setTocOn(id); lockUntil.current = Date.now() + 900; document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
              >
                {label}
              </a>
            ))}
          </div>
          <div className="tc-prog"><span style={{ transform: `scaleX(${progress})` }} /></div>
          <a href={LINKS.githubEdit} target="_blank" rel="noreferrer" title="Edit this page on GitHub" className="!mt-5 !flex items-center gap-1.5 !pl-0">
            <Github size={15} />Edit on GitHub
          </a>
        </aside>
      </div>
      <SiteFooter />
    </div>
  );
}
