"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { HoldToConfirm } from "@/components/HoldToConfirm";
import { Mail, Tick } from "@/components/Icons";

const Tile = ({ name, cat, children }: { name: string; cat: string; children: React.ReactNode }) => (
  <Link href="/components" className="ctile">
    <div className="pvw">{children}</div>
    <div className="ft">{name}<span>{cat}</span></div>
  </Link>
);
const card = "w-[150px] max-w-full rounded-xl border border-black/[.06] bg-white p-3";

export default function ChangelogPage() {
  const [email, setEmail] = useState("");
  const [sub, setSub] = useState(false);

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky" style={{ backgroundPosition: "center -520px" }}>
        <SiteNav />
        <div className="relative z-[1] flex flex-col items-center gap-6 px-6 pb-[120px] pt-10 text-center">
          <div>
            <h1 className="disp text-[40px] font-medium leading-[1.05] text-white md:text-[48px]">Changelog</h1>
            <p className="mt-3 text-[17px] text-white/90">New components every week. Here’s what shipped.</p>
          </div>
          {/* TODO: persist subscribers (needs an email list backend). */}
          <form
            className="flex h-[52px] w-full max-w-[420px] items-center gap-1.5 rounded-2xl bg-white py-1 pl-4 pr-1 shadow-[0_1px_2px_rgba(10,40,90,.1),0_8px_20px_-10px_rgba(10,40,90,.25)]"
            onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setSub(true); }}
          >
            <Mail className="flex-none text-text-2" />
            <input type="email" required aria-label="Email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 flex-1 border-0 bg-transparent text-[15px] outline-none" />
            <button type="submit" className="gb !h-11 !w-[118px] !px-4 !text-[14px]" disabled={sub}>
              {sub ? <span className="flex items-center gap-1.5"><Tick size={16} />You’re in</span> : "Subscribe"}
            </button>
          </form>
        </div>
        <div className="sky-fade" />
      </div>

      <div className="mx-auto flex w-full max-w-[1040px] flex-col px-6 pb-24">
        <div className="ce">
          <div className="ce-d"><b>June 2, 2025</b><span>v1.8.0</span></div>
          <div>
            <h2>Invite modal, usage meter and feedback widget</h2>
            <p>Three components for the boring parts of a SaaS app that people still notice. The invite modal flags bad emails as you paste, the usage meter projects when you’ll hit your limit, and the feedback face morphs as you drag.</p>
            <div className="ct3">
              <Tile name="Invite modal" cat="Overlays">
                <div className={`${card} flex flex-col gap-1.5`}>
                  <div className="text-[11px] font-medium">Invite to Acme</div>
                  <div className="h-[18px] rounded-md bg-[#f4f4f4] px-1.5 text-[10px] leading-[18px] text-text-2">leo.park@acme.dev</div>
                  <div className="h-[18px] rounded-md bg-danger-soft px-1.5 text-[10px] leading-[18px] text-danger">tom@acme</div>
                  <div className="gb !h-[22px] !rounded-[7px] !p-0 !text-[10px]">Send 3 invites</div>
                </div>
              </Tile>
              <Tile name="Plan usage meter" cat="Data">
                <div className={card}>
                  <div className="text-[10px] text-text-3">API calls</div>
                  <div className="text-[18px] font-semibold tabular-nums tracking-[-0.02em]">8,420</div>
                  <div className="mt-1.5 flex h-9 items-end gap-[3px]">
                    {[[30, "#1a6dff"], [40, "#1a6dff"], [48, "#1a6dff"], [60, "#1a6dff"], [70, "#1a6dff"], [84, "#b9d1ff"], [100, "#f4b5af"]].map(([h, c], i) => (
                      <i key={i} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: c as string }} />
                    ))}
                  </div>
                </div>
              </Tile>
              <Tile name="Feedback widget" cat="Feedback">
                <div className={`${card} flex flex-col items-center gap-2`}>
                  <div className="text-[10px] font-medium">How’s the new deploy flow?</div>
                  <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#f5c842" /><circle cx="14" cy="16" r="2.4" fill="#141414" /><circle cx="26" cy="16" r="2.4" fill="#141414" /><path d="M13 25c4 4 10 4 14 0" stroke="#141414" strokeWidth="2.4" fill="none" strokeLinecap="round" /></svg>
                  <div className="h-[3px] w-full rounded-sm" style={{ background: "linear-gradient(90deg,#f5c842 70%,#e6e6e6 70%)" }} />
                </div>
              </Tile>
            </div>
          </div>
        </div>

        <div className="ce">
          <div className="ce-d"><b>May 26, 2025</b><span>v1.7.0</span></div>
          <div>
            <h2>Hold to confirm can undo</h2>
            <p>Once the hold completes, the button steps aside and leaves an Undo behind for five seconds. Hold it below to try.</p>
            <div className="mt-6 h-[180px] rounded-[20px] border border-border p-1.5">
              <div className="flex h-full items-center justify-center rounded-[15px] bg-[#eef4ff]"><HoldToConfirm /></div>
            </div>
          </div>
        </div>

        <div className="ce">
          <div className="ce-d"><b>May 19, 2025</b><span>mcp 0.4.0</span></div>
          <div>
            <h2>The MCP reads your theme</h2>
            <p>A new <span className="code-i">kinetic.theme</span> tool hands your agent your Tailwind colours, radius and path alias before it writes anything, so components land in your brand instead of ours.</p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-[#fafafa] px-5 py-4">
              <pre className="code m-0 text-[14px] leading-[1.75]"><span className="p">$</span>{" npx kinetic-mcp@latest\n"}<span className="p">✓ 5 tools: search, get, add, theme, list</span></pre>
            </div>
          </div>
        </div>

        <div className="ce">
          <div className="ce-d"><b>May 12, 2025</b><span>v1.6.2</span></div>
          <div>
            <h2>Fixes and polish</h2>
            <div className="fx">
              {[["Odometer", "Digits no longer clip on Safari when the price drops a column."], ["OTP", "Pasting a six digit code from SMS fills every box at once."], ["File tree", "Arrow keys move between rows, and Left folds the parent."], ["Toggles", "Respects your reduced motion setting."]].map(([a, b]) => (
                <div key={a}><em>{a}</em>{b}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
