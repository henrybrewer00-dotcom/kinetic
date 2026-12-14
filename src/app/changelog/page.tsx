"use client";

import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { Tile } from "@/components/Tile";
import { bySlug, COMPONENT_COUNT } from "@/lib/catalog";
import { Github } from "@/components/Icons";
import { LINKS } from "@/lib/links";

// Every entry here maps to commits on main. Keep it that way: no planned work, no invented versions.
const COMMITS = `${LINKS.github}/commits/main`;

const Tiles = ({ slugs }: { slugs: string[] }) => (
  <div className="cl-tiles">
    {slugs.map((s) => bySlug(s)).filter(Boolean).map((e) => <Tile key={e!.slug} entry={e!} />)}
  </div>
);

const Entry = ({ date, tag, title, children }: { date: string; tag: string; title: string; children: React.ReactNode }) => (
  <section className="ce">
    <div className="ce-d"><b>{date}</b><span>{tag}</span></div>
    <div className="min-w-0">
      <h2>{title}</h2>
      {children}
    </div>
  </section>
);

export default function ChangelogPage() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky" style={{ backgroundPosition: "center -520px" }}>
        <SiteNav />
        <div className="relative z-[1] flex flex-col items-center gap-6 px-6 pb-[120px] pt-10 text-center">
          <div>
            <h1 className="disp text-[40px] font-medium leading-[1.05] text-white md:text-[48px]">Changelog</h1>
            <p className="mt-3 text-[17px] text-white/90">What shipped, straight from the commit history.</p>
          </div>
          <a href={COMMITS} target="_blank" rel="noreferrer" className="gb white !h-11 !px-5 !text-[14px]">
            <Github size={18} />See every commit
          </a>
        </div>
        <div className="sky-fade" />
      </div>

      <div className="mx-auto flex w-full max-w-[1040px] flex-col px-6 pb-24">
        <Entry date="December 13, 2026" tag="No accounts" title="No sign up, three new backgrounds">
          <p>Sign in is gone. Everything is free with no account: copy, download, or save components into folders that live on your computer. Every component page has a Download button for the .html file. Three new backgrounds landed, and Gradient Mesh was retired.</p>
          <Tiles slugs={["dither-field", "silk-flow", "ascii-field"]} />
        </Entry>

        <Entry date="December 10, 2026" tag="Polish" title="Smoother previews, livelier components">
          <p>The gallery only runs the previews you can see, so scrolling through all {COMPONENT_COUNT} stays smooth. Every component now animates in when it scrolls into view, and a few got real upgrades.</p>
          <div className="fx">
            {[
              ["Dot grid", "Bigger swell toward the cursor, and a click sends a ripple across the grid."],
              ["Popover", "What’s New opens on its own so the preview isn’t an empty box."],
              ["Empty state", "Hover the card and the folder opens with a page lifting out."],
              ["Docs", "The table of contents follows your scroll and the numbered steps light up as you reach them."],
            ].map(([a, b]) => (
              <div key={a}><em>{a}</em>{b}</div>
            ))}
          </div>
          <Tiles slugs={["interactive-dot-grid", "whats-new-popover", "empty-state-with-action"]} />
        </Entry>

        <Entry date="December 10, 2026" tag="+12 components" title="Backgrounds, text and effects">
          <p>Twelve new components, taking the library to {COMPONENT_COUNT}. There’s also a new gallery to browse them by category, and every component has its own page with a big live preview.</p>
          <Tiles slugs={["aurora-background", "magnifying-dock", "scramble-text", "border-beam", "spotlight-cards", "interactive-dot-grid"]} />
        </Entry>

        <Entry date="December 10, 2026" tag="Launch" title="Kinetic is live">
          <p>The first 39 components, each a single HTML file you can copy without an account. Sign in with Google or GitHub only if you want to save favourites. MIT licensed.</p>
          <Tiles slugs={["hold-to-confirm-button", "dynamic-island-notification", "odometer-pricing-toggle"]} />
        </Entry>

        <p className="pt-10 text-[15px] text-text-3">
          Want something in the next entry? <a href={LINKS.github} target="_blank" rel="noreferrer" className="text-accent no-underline">Make a PR</a> and I’ll take a look, or <Link href="/components" className="text-accent no-underline">browse what’s here</Link>.
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
