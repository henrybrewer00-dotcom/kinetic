import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { MorphCopy } from "@/components/CopyButton";
import { CardFoot } from "@/components/CardFoot";
import { Tile } from "@/components/Tile";
import { ComponentFrame } from "@/components/ComponentFrame";
import { ArrowRight, ClaudeMark, CursorMark, Github, Tick } from "@/components/Icons";
import { LINKS, MCP_CMD } from "@/lib/links";
import { COMPONENT_COUNT, bySlug } from "@/lib/catalog";

const NEW_CARDS = ["gradient-mesh", "gradient-text", "logo-marquee", "interactive-dot-grid"];

const Live = ({ slug, className = "", zoom = 1, fill = false }: { slug: string; className?: string; zoom?: number; fill?: boolean }) => {
  const c = bySlug(slug)!;
  return <ComponentFrame entry={c} zoom={zoom} fill={fill} maxScale={1.3} className={className} />;
};

export default function Landing() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky hero-sky relative">
        <SiteNav />
        <section className="flex flex-col items-center px-6 pb-24 pt-16 text-center md:pb-[170px] md:pt-[120px]">
          <h1 className="disp max-w-[820px] text-balance text-[40px] font-medium leading-[1.04] text-white md:text-[64px]">
            Animated UI components, free and open source
          </h1>
          <p className="mt-7 max-w-[660px] text-balance text-[17px] leading-[1.5] text-white/90 md:text-[19px]">
            {COMPONENT_COUNT} components you copy into your app and change however you like. A free MCP server lets your coding agent find and add them for you.
          </p>
          <div className="mt-11 flex flex-wrap justify-center gap-3">
            <Link href="/components" className="gb">Browse components</Link>
            <div className="cp-row">
              <span className="cp-code" title={MCP_CMD}><b>$</b> claude mcp add kinetic</span>
              <MorphCopy text={MCP_CMD} />
            </div>
          </div>
        </section>

        <section className="relative z-[1] mx-auto grid w-full max-w-[1280px] grid-cols-1 items-start gap-8 px-5 pb-24 pt-2 md:grid-cols-3 md:gap-10 md:px-12 md:pb-32">
          <div className="qc qin md:col-span-2">
            <Live slug="aurora-background" fill zoom={1.1} className="h-[300px] md:h-[360px]" />
            <CardFoot slug="aurora-background" />
          </div>
          <div className="qc qin">
            <Live slug="tilt-card" fill zoom={1.1} className="h-[300px] md:h-[360px]" />
            <CardFoot slug="tilt-card" />
          </div>
          <div className="qc qin">
            <Live slug="scramble-text" fill zoom={0.9} className="h-[300px] md:h-[340px]" />
            <CardFoot slug="scramble-text" />
          </div>
          <div className="qc qin md:col-span-2">
            <Live slug="spotlight-cards" fill zoom={1.1} className="h-[300px] md:h-[340px]" />
            <CardFoot slug="spotlight-cards" />
          </div>
          <div className="qc qin">
            <Live slug="border-beam" fill zoom={0.9} className="h-[300px] md:h-[340px]" />
            <CardFoot slug="border-beam" />
          </div>
          <div className="qc qin">
            <Live slug="shimmer-text" fill zoom={0.9} className="h-[300px] md:h-[340px]" />
            <CardFoot slug="shimmer-text" />
          </div>
          <div className="qc qin">
            <Live slug="magnifying-dock" fill zoom={0.9} className="h-[300px] md:h-[340px]" />
            <CardFoot slug="magnifying-dock" />
          </div>
        </section>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] bg-gradient-to-b from-white/0 via-white/80 to-white" />
      </div>

      <section className="rise mx-auto grid w-full max-w-[1280px] items-center gap-12 px-6 pb-32 pt-8 md:px-12 lg:grid-cols-[440px_1fr] lg:gap-20 lg:pt-12">
        <div>
          <h2 className="disp text-balance text-[32px] font-medium leading-[1.08] md:text-[42px]">A free MCP server, so your agent knows every component</h2>
          <p className="mt-[18px] text-[17px] leading-[1.55] text-text-2">
            Add it once. Then ask for what you need in plain words, and your agent finds the right component, pulls the source and fits it to your code.
          </p>
          <div className="mt-7 flex flex-col rounded-2xl bg-[#f6f6f6] px-[18px] py-1">
            {["Free, MIT licensed, runs on your machine", "One HTML file per component, no dependencies", "New components show up the day they ship"].map((t, i) => (
              <div key={t} className={`flex h-[52px] items-center gap-3 text-[15px] ${i < 2 ? "border-b border-[#ebebeb]" : ""}`}>
                <Tick size={18} className="text-text-2" />
                {t}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-[14px] text-text-3">
            Works with
            <Link href="/mcp" className="flex items-center gap-1.5 text-text no-underline"><ClaudeMark />Claude Code</Link>
            <Link href="/mcp" className="flex items-center gap-1.5 text-text no-underline"><CursorMark />Cursor</Link>
            <Link href="/mcp" className="no-underline">Codex, Zed</Link>
          </div>
        </div>
        <div className="min-w-0 overflow-hidden rounded-3xl border border-border">
          <div className="mono flex flex-col overflow-x-auto px-6 py-7 text-[14px] leading-[1.8] text-[#3a3a3a] md:px-8">
            <div className="rounded-xl bg-[#f6f6f6] px-4 py-3 font-sans text-[15px] leading-normal text-text">Add a hold to delete button to the danger zone in project settings</div>
            <div className="mt-[18px] whitespace-nowrap"><span className="text-[#d97757]">●</span> search_components <span className="text-[#8a8a8a]">"delete confirm"</span></div>
            <div className="whitespace-nowrap pl-[18px] text-[#8a8a8a]">hold-to-confirm-button</div>
            <div className="whitespace-nowrap"><span className="text-[#d97757]">●</span> get_component <span className="text-[#8a8a8a]">"hold-to-confirm-button"</span></div>
            <div className="whitespace-nowrap"><span className="text-[#d97757]">●</span> Write components/HoldToConfirm.tsx</div>
            <div className="whitespace-nowrap"><span className="text-[#d97757]">●</span> Edit app/settings/danger-zone.tsx</div>
            <div className="mt-2.5 overflow-hidden whitespace-nowrap rounded-xl border border-border text-[13px] leading-[1.9]">
              <div className="bg-danger-soft px-3.5 text-[#a42a21]">{"− <Button variant=\"destructive\" onClick={remove}>"}</div>
              <div className="bg-success-soft px-3.5 text-[#11713a]">{"+ <HoldToConfirm duration={1400} onConfirm={remove}>"}</div>
              <div className="px-3.5 text-[#8a8a8a]">Delete project</div>
            </div>
          </div>
          <div className="border-t border-border">
            <div className="px-6 pt-5 md:px-8">
              <div className="text-[15px] font-medium">Danger zone</div>
              <div className="mt-0.5 text-[14px] text-text-3">localhost:3000/settings</div>
            </div>
            <Live slug="hold-to-confirm-button" zoom={3.6} className="h-[130px] pb-2" />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1280px] px-6 pb-10 md:px-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="disp text-[32px] font-medium leading-[1.1]">New this week</h2>
            <p className="mt-2 text-[16px] text-text-2">Four of the latest additions</p>
          </div>
          <Link href="/components" className="flex items-center gap-1.5 whitespace-nowrap text-[15px] text-text no-underline">
            See all {COMPONENT_COUNT} <ArrowRight />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {NEW_CARDS.map((slug) => <Tile key={slug} entry={bySlug(slug)!} />)}
        </div>
      </section>

      <section
        className="mt-20 flex flex-col items-center px-6 pb-32 pt-24 text-center text-white md:h-[740px] md:pt-[290px]"
        style={{
          background:
            "linear-gradient(180deg,#fff 0,#fff 40px,rgba(255,255,255,.9) 100px,rgba(255,255,255,.6) 170px,rgba(255,255,255,.28) 240px,rgba(255,255,255,.08) 300px,rgba(255,255,255,0) 340px) top / 100% 100% no-repeat, linear-gradient(0deg,rgba(255,255,255,.75) 0,rgba(255,255,255,0) 90px) bottom / 100% 100% no-repeat, linear-gradient(0deg,rgba(20,50,110,.42),rgba(20,50,110,.42)), #5b8fd6 var(--sky-img) center bottom / cover no-repeat",
        }}
      >
        <h2 className="disp max-w-[720px] text-balance text-[34px] font-medium leading-[1.05] md:text-[48px]">Start with one component. Keep the ones you like.</h2>
        <p className="mt-3.5 text-[18px] text-white/90">Free, and no account needed to copy. Sign in only to save the ones you like.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link href="/components" className="gb">Browse components</Link>
          <a className="sb !bg-white" href={LINKS.github} target="_blank" rel="noreferrer" title="Kinetic on GitHub">
            <Github size={18} />
            View on GitHub
          </a>
        </div>
      </section>
      <SiteFooter className="relative z-[1] -mt-[72px] !border-t-0 text-white [&_a]:!text-white/90 [&_span]:!text-white/90" />
    </div>
  );
}
