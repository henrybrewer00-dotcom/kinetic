import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { MorphCopy } from "@/components/CopyButton";
import { CardFoot } from "@/components/CardFoot";
import { HoldToConfirm } from "@/components/HoldToConfirm";
import { OdometerPricing, OtpInput, ToggleTiles } from "@/components/Demos";
import { FeedbackMini, FileTreeMini, InviteMini, UsageMini } from "@/components/Previews";
import { ArrowRight, ClaudeMark, CursorMark, Github, Tick } from "@/components/Icons";
import { LINKS } from "@/lib/links";
import { COMPONENT_COUNT } from "@/lib/catalog";
import { GithubStars } from "@/components/GithubStars";

const NEW_CARDS = [
  { name: "Invite modal", cat: "Overlays", stars: 412, Preview: InviteMini },
  { name: "Plan usage meter", cat: "Data", stars: 688, Preview: UsageMini },
  { name: "Feedback widget", cat: "Feedback", stars: 903, Preview: FeedbackMini },
  { name: "File tree", cat: "Navigation", stars: 357, Preview: FileTreeMini },
];

export default function Landing() {
  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky relative" style={{ backgroundPosition: "center top" }}>
        <SiteNav />
        <section className="flex flex-col items-center px-6 pb-12 pt-12 text-center md:pt-20">
          <h1 className="disp max-w-[820px] text-balance text-[40px] font-medium leading-[1.04] text-white md:text-[64px]">
            Animated React components, free and open source
          </h1>
          <p className="mt-[22px] max-w-[660px] text-balance text-[17px] leading-[1.5] text-white/90 md:text-[19px]">
            {COMPONENT_COUNT} components you copy into your app and change however you like. A free MCP server lets Claude Code and Cursor add them for you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            <Link href="/components" className="gb">Browse components</Link>
            <div className="cp-row">
              <span className="cp-code"><b>$</b> npx kinetic mcp add</span>
              <MorphCopy text="npx kinetic mcp add" />
            </div>
          </div>
        </section>

        <section className="relative z-[1] grid grid-cols-1 items-start gap-7 px-4 pb-24 pt-2 md:grid-cols-3 md:gap-x-8 md:px-12 lg:px-24">
          <div className="qc qin md:col-span-2 md:-rotate-[1.2deg]">
            <div className="qs"><ToggleTiles /></div>
            <CardFoot name="Toggles with personality" meta="Inputs" stars={1109} slug="toggles" />
          </div>
          <div className="qc qin md:translate-y-[18px] md:rotate-[1.6deg]">
            <div className="qs">
              <div className="flex flex-col items-center gap-4">
                <HoldToConfirm />
                <div className="text-[13px] text-text-3">Removes acme-web and its 214 deployments</div>
              </div>
            </div>
            <CardFoot name="Hold to confirm" meta="Buttons" stars={2184} slug="hold-to-confirm" />
          </div>
          <div className="qc qin md:translate-y-2 md:rotate-1">
            <div className="qs"><OdometerPricing /></div>
            <CardFoot name="Odometer pricing toggle" meta="Data" stars={1276} slug="odometer-pricing" />
          </div>
          <div className="qc qin md:col-span-2 md:translate-y-5 md:-rotate-[.8deg]">
            <div className="qs"><OtpInput /></div>
            <CardFoot name="OTP code input" meta="Inputs" stars={1430} slug="otp-input" />
          </div>
        </section>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] bg-gradient-to-b from-white/0 via-white/80 to-white" />
      </div>

      <section className="rise grid items-center gap-10 px-6 pb-20 pt-16 lg:grid-cols-[440px_1fr] lg:gap-16 lg:px-16">
        <div>
          <h2 className="disp text-balance text-[32px] font-medium leading-[1.08] md:text-[42px]">A free MCP server, so your agent knows every component</h2>
          <p className="mt-[18px] text-[17px] leading-[1.55] text-text-2">
            Add it once. Then ask for what you need in plain words, and your agent finds the right component, pulls the source and fits it to your code.
          </p>
          <div className="mt-7 flex flex-col rounded-2xl bg-[#f6f6f6] px-[18px] py-1">
            {["Free, MIT licensed, runs on your machine", "Reads your Tailwind setup and path aliases", "New components show up the day they ship"].map((t, i) => (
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
            <div className="mt-[18px] whitespace-nowrap"><span className="text-[#d97757]">●</span> kinetic.search <span className="text-[#8a8a8a]">"delete confirm"</span></div>
            <div className="whitespace-nowrap pl-[18px] text-[#8a8a8a]">3 results: hold-to-confirm, undo-toast, confirm-dialog</div>
            <div className="whitespace-nowrap"><span className="text-[#d97757]">●</span> kinetic.get <span className="text-[#8a8a8a]">"hold-to-confirm"</span></div>
            <div className="whitespace-nowrap"><span className="text-[#d97757]">●</span> Write components/ui/hold-to-confirm.tsx <span className="text-success">+142</span></div>
            <div className="whitespace-nowrap"><span className="text-[#d97757]">●</span> Edit app/settings/danger-zone.tsx <span className="text-success">+4</span> <span className="text-danger">−2</span></div>
            <div className="mt-2.5 overflow-hidden whitespace-nowrap rounded-xl border border-border text-[13px] leading-[1.9]">
              <div className="bg-danger-soft px-3.5 text-[#a42a21]">{"− <Button variant=\"destructive\" onClick={remove}>"}</div>
              <div className="bg-success-soft px-3.5 text-[#11713a]">{"+ <HoldToConfirm duration={1400} onConfirm={remove}>"}</div>
              <div className="px-3.5 text-[#8a8a8a]">Delete project</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6 border-t border-border px-6 py-5 md:px-8">
            <div className="flex-1">
              <div className="text-[15px] font-medium">Danger zone</div>
              <div className="mt-0.5 text-[14px] text-text-3">localhost:3000/settings · added in 18s</div>
            </div>
            <HoldToConfirm compact width={200} height={44} />
          </div>
        </div>
      </section>

      <section className="px-6 pb-6 md:px-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="disp text-[32px] font-medium leading-[1.1]">New this week</h2>
            <p className="mt-2 text-[16px] text-text-2">Four components shipped since Monday</p>
          </div>
          <Link href="/components" className="flex items-center gap-1.5 whitespace-nowrap text-[15px] text-text no-underline">
            See all {COMPONENT_COUNT} <ArrowRight />
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {NEW_CARDS.map(({ name, cat, stars, Preview }) => (
            <Link key={name} href="/components" className="mc">
              <div className="mp"><Preview /></div>
              <div className="mf">
                <b>{name}</b>
                <span className="c">{cat}</span>
                <span className="ib"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" /></svg>{stars}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="mt-6 flex flex-col items-center px-6 pb-32 pt-24 text-center text-white md:h-[740px] md:pt-[290px]"
        style={{
          background:
            "linear-gradient(180deg,#fff 0,#fff 40px,rgba(255,255,255,.9) 100px,rgba(255,255,255,.6) 170px,rgba(255,255,255,.28) 240px,rgba(255,255,255,.08) 300px,rgba(255,255,255,0) 340px) top / 100% 100% no-repeat, linear-gradient(0deg,rgba(255,255,255,.75) 0,rgba(255,255,255,0) 90px) bottom / 100% 100% no-repeat, #fff var(--sky-img) center bottom / auto 100% no-repeat",
        }}
      >
        <h2 className="disp max-w-[720px] text-balance text-[34px] font-medium leading-[1.05] md:text-[48px]">Start with one component. Keep the ones you like.</h2>
        <p className="mt-3.5 text-[18px] text-white/90">Free, with no account needed to copy. Sign in only to keep your stars and favourites.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link href="/components" className="gb">Browse components</Link>
          <a className="sb !bg-white" href={LINKS.github} target="_blank" rel="noreferrer" title="Star Kinetic on GitHub">
            <Github size={18} />
            Star on GitHub
            <GithubStars className="font-normal tabular-nums text-text-3" />
          </a>
        </div>
      </section>
      <SiteFooter className="relative z-[1] -mt-[72px] !border-t-0 text-white [&_a]:!text-white/90 [&_span]:!text-white/90" />
    </div>
  );
}
