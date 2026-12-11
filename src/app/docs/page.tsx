"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { CopyButton } from "@/components/CopyButton";
import { Code } from "@/components/Code";
import { Github, Search } from "@/components/Icons";
import { LINKS } from "@/lib/links";
import { CATALOG, COMPONENT_COUNT, CATEGORIES, countIn, bySlug } from "@/lib/catalog";
import { ComponentFrame } from "@/components/ComponentFrame";

type Doc = "intro" | "install" | "theming" | "a11y";

const TOC: Record<Doc, [string, string][]> = {
  install: [["sec-mcp", "Connect the MCP"], ["sec-cli", "Add with the CLI"], ["sec-use", "Use it"], ["sec-props", "Props"]],
  intro: [["sec-what", "What you get"], ["sec-req", "Requirements"]],
  theming: [["sec-tokens", "Set your tokens"], ["sec-theme-mcp", "Let your agent read it"], ["sec-dark", "Dark mode"]],
  a11y: [["sec-support", "What’s covered"], ["sec-testing", "Found a gap?"]],
};

const CATS = CATEGORIES.map((c) => [c, countIn(c)] as const);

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
          <label className="flex h-12 w-full max-w-[400px] items-center gap-2.5 rounded-[14px] bg-white pl-4 pr-2.5 text-text-3 shadow-[0_1px_2px_rgba(10,40,90,.1),0_8px_20px_-10px_rgba(10,40,90,.25)]">
            <Search size={18} className="text-text-2" />
            <input aria-label="Search the docs" placeholder="Search the docs" className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-text outline-none" />
            <span className="flex gap-1"><span className="kc">⌘</span><span className="kc">K</span></span>
          </label>
        </div>
        <div className="sky-fade" />
      </div>

      <div className="grid items-start gap-10 px-6 pb-24 pt-2 lg:grid-cols-[240px_minmax(0,1fr)_200px] lg:gap-16 lg:px-16">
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

        <article className="ar max-w-[720px]">
          {doc === "install" && (
            <>
              <Eyebrow /><H1>Installation</H1>
              <Lead>Kinetic isn’t a package you install. Each component is one file you own, so you can read it, change it and delete what you don’t need. Your agent can add them, or you can copy them yourself.</Lead>
              <div className="st-n" id="sec-mcp"><i>1</i><h2>Connect the MCP</h2></div>
              <p>One command, and Claude Code can search and add every component. Other agents are on the <Link href="/mcp" className="text-accent no-underline">MCP page</Link>.</p>
              <Block src="$ claude mcp add kinetic -- npx -y kinetic-mcp" />
              <div className="st-n" id="sec-cli"><i>2</i><h2>Or add one with the CLI</h2></div>
              <p>The CLI writes the file to <code>components/ui</code> and installs <code>motion</code> if it’s missing.</p>
              <Block src={"$ npx kinetic add hold-to-confirm\n✓ components/ui/hold-to-confirm.tsx\n✓ motion@11.3.2"} copy="npx kinetic add hold-to-confirm" />
              <div className="st-n" id="sec-use"><i>3</i><h2>Use it</h2></div>
              <p>Import it like any of your own components. Try the one below, it’s the real thing.</p>
              <div className="mt-[18px] overflow-hidden rounded-[20px] border border-border">
                <ComponentFrame entry={bySlug("hold-to-confirm-button")!} zoom={2.6} className="m-1.5 h-[170px] rounded-[15px]" />
                <div className="flex items-start justify-between gap-2 overflow-x-auto border-t border-border py-4 pl-5 pr-2.5">
                  <Code src={'import { HoldToConfirm } from "@/components/ui/hold-to-confirm"\n\n<HoldToConfirm duration={1400} onConfirm={deleteProject}>\n  Hold to delete\n</HoldToConfirm>'} />
                  <CopyButton text={'import { HoldToConfirm } from "@/components/ui/hold-to-confirm"\n\n<HoldToConfirm duration={1400} onConfirm={deleteProject}>\n  Hold to delete\n</HoldToConfirm>'} />
                </div>
              </div>
              <h2 id="sec-props">Props</h2>
              <div className="mt-3.5 border-t border-border">
                {[["duration", "How long to hold, in ms", "1400"], ["onConfirm", "Runs once the hold completes", "required"], ["holdingLabel", "Label while the button fills", '"Keep holding…"'], ["undo", "Show an Undo button after", "true"]].map(([a, b, c]) => (
                  <div key={a} className="pr"><b>{a}</b><span>{b}</span><em>{c}</em></div>
                ))}
              </div>
              <div className="pager">
                <button className="dn" onClick={() => go("intro")}><span>Previous</span><span>Introduction</span></button>
                <Link href="/mcp" className="dn !h-auto flex-col !items-end gap-0.5 rounded-2xl border border-border px-[18px] py-4"><span className="text-[13px] text-text-3">Next</span><span className="font-medium text-text">MCP server</span></Link>
              </div>
            </>
          )}
          {doc === "intro" && (
            <>
              <Eyebrow /><H1>Introduction</H1>
              <Lead>Kinetic is {COMPONENT_COUNT} animated React components you copy into your project, one file each. They’re free, MIT licensed and built on Tailwind and Motion, so they read like code you wrote yourself.</Lead>
              <h2 id="sec-what">What you get</h2>
              <div className="mt-3.5 border-t border-border">
                {[["One file per component", "No package to update and no wrapper API to learn. Change anything."], ["Motion that means something", "Holds fill, prices roll and buttons morph to show what just happened."], ["An MCP server", "Claude Code, Cursor, Codex and Zed can search and add components for you."], ["Your theme", "Components read your Tailwind colours and radii instead of bringing their own."]].map(([a, b]) => (
                  <div key={a} className="pr two"><b>{a}</b><span>{b}</span></div>
                ))}
              </div>
              <h2 id="sec-req">Requirements</h2>
              <div className="mt-3.5 border-t border-border">
                {[["react", "Hooks and transitions", "18 or newer"], ["tailwindcss", "Colours, spacing and radii", "3.4 or 4"], ["motion", "Springs and layout animation", "11 or newer"], ["node", "Only for the MCP server and CLI", "18 or newer"]].map(([a, b, c]) => (
                  <div key={a} className="pr"><b>{a}</b><span>{b}</span><em>{c}</em></div>
                ))}
              </div>
              <Pager next={["install", "Installation"]} />
            </>
          )}
          {doc === "theming" && (
            <>
              <Eyebrow /><H1>Theming</H1>
              <Lead>Components use your Tailwind theme, so they land in your colours without edits. Set a few tokens once and every component picks them up.</Lead>
              <h2 id="sec-tokens">Set your tokens</h2>
              <p>Kinetic uses <code>accent</code> for focus and selection, <code>danger</code> for anything destructive and your radius scale for corners.</p>
              <Block src={"/* app/globals.css */\n@theme {\n  --color-accent: #1a6dff;\n  --color-danger: #d63a2f;\n  --radius-card: 24px;\n}"} />
              <h2 id="sec-theme-mcp">Let your agent read it</h2>
              <p>The <code>kinetic.theme</code> tool hands your agent these values before it writes a file, so you never paste colours into a prompt.</p>
              <Block src="Use the kinetic MCP to add otp-input. Match my theme." copy="" />
              <h2 id="sec-dark">Dark mode</h2>
              <p>Components follow the <code>dark</code> class or <code>prefers-color-scheme</code>, whichever your Tailwind config uses. Surfaces and borders step up from your background, so nothing needs a second set of colours.</p>
              <Pager prev={["install", "Installation"]} next={["a11y", "Accessibility"]} />
            </>
          )}
          {doc === "a11y" && (
            <>
              <Eyebrow /><H1>Accessibility</H1>
              <Lead>Motion is the point of Kinetic, so every component is built to work just as well without it.</Lead>
              <h2 id="sec-support">What’s covered</h2>
              <div className="mt-3.5 border-t border-border">
                {[["Reduced motion", "With prefers-reduced-motion on, moves become short fades."], ["Keyboard", "Every control works with Tab, Enter, Space and the arrow keys."], ["Screen readers", "Live regions announce changes like “Copied” and “Verified”."], ["Hold to confirm", "Holding Enter or Space works the same as a long press."]].map(([a, b]) => (
                  <div key={a} className="pr two"><b>{a}</b><span>{b}</span></div>
                ))}
              </div>
              <h2 id="sec-testing">Found a gap?</h2>
              <p>Accessibility is checked by hand as components are added, so some gaps will slip through. Found one? Make a PR and I’ll take a look.</p>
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
