"use client";

import { useState } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { CopyButton } from "@/components/CopyButton";
import { Code } from "@/components/Code";
import { COMPONENT_COUNT } from "@/lib/catalog";
import { ClaudeMark, CursorMark, Info, Plus } from "@/components/Icons";

const AGENTS = [
  {
    id: "claude",
    label: "Claude Code",
    icon: <ClaudeMark />,
    copy: "claude mcp add kinetic -- npx -y kinetic-mcp",
    code: '$ claude mcp add kinetic -- npx -y kinetic-mcp\n✓ Added kinetic to ~/.claude.json · 5 tools',
  },
  {
    id: "cursor",
    label: "Cursor",
    icon: <CursorMark />,
    copy: '{ "mcpServers": { "kinetic": { "command": "npx", "args": ["-y", "kinetic-mcp"] } } }',
    code: '// .cursor/mcp.json\n{ "mcpServers": { "kinetic": { "command": "npx", "args": ["-y", "kinetic-mcp"] } } }',
  },
  {
    id: "codex",
    label: "Codex",
    icon: (
      <svg viewBox="180.5 180.5 354.674 354.674" width="16" height="16" fill="#141414" aria-hidden="true">
        <path d="M508.749 317.399c8.028-30.085.242-63.515-23.36-87.117-23.601-23.601-57.029-31.387-87.116-23.359-22.042-21.995-54.883-31.967-87.125-23.327-32.242 8.638-55.698 33.696-63.788 63.765-30.069 8.09-55.127 31.549-63.765 63.788-8.638 32.242 1.332 65.083 23.329 87.125-8.028 30.085-.241 63.515 23.36 87.117 23.601 23.601 57.029 31.388 87.117 23.359 22.041 21.995 54.885 31.967 87.124 23.329 32.242-8.638 55.698-33.695 63.788-63.764 30.07-8.091 55.127-31.549 63.765-63.789s-1.331-65.083-23.329-87.124z" />
      </svg>
    ),
    copy: '[mcp_servers.kinetic]\ncommand = "npx"\nargs = ["-y", "kinetic-mcp"]',
    code: '# ~/.codex/config.toml\n[mcp_servers.kinetic]\ncommand = "npx"\nargs = ["-y", "kinetic-mcp"]',
  },
  {
    id: "zed",
    label: "Zed",
    icon: (
      <svg width="15" height="15" fill="none" viewBox="0 0 96 96" aria-hidden="true">
        <path fill="#141414" fillRule="evenodd" d="M9 6a3 3 0 0 0-3 3v66H0V9a9 9 0 0 1 9-9h80.379c4.009 0 6.016 4.847 3.182 7.682L43.055 57.187H57V51h6v7.688a4.5 4.5 0 0 1-4.5 4.5H37.055L26.743 73.5H73.5V36h6v37.5a6 6 0 0 1-6 6H20.743L10.243 90H87a3 3 0 0 0 3-3V21h6v66a9 9 0 0 1-9 9H6.621c-4.009 0-6.016-4.847-3.182-7.682L52.757 39H39v6h-6v-7.5a4.5 4.5 0 0 1 4.5-4.5h21.257l10.5-10.5H22.5V60h-6V22.5a6 6 0 0 1 6-6h52.757L85.757 6H9Z" clipRule="evenodd" />
      </svg>
    ),
    copy: '"context_servers": { "kinetic": { "command": { "path": "npx", "args": ["-y", "kinetic-mcp"] } } }',
    code: '// settings.json\n"context_servers": { "kinetic": { "command": { "path": "npx", "args": ["-y", "kinetic-mcp"] } } }',
  },
];

const TOOLS = [
  { id: "search", name: "kinetic.search", desc: "Find components by what they do", req: 'kinetic.search({ query: "confirm destructive", limit: 3 })', res: '[\n  { slug: "hold-to-confirm", category: "buttons", stars: 2184 },\n  { slug: "undo-toast", category: "feedback", stars: 941 },\n  { slug: "confirm-dialog", category: "overlays", stars: 702 }\n]' },
  { id: "get", name: "kinetic.get", desc: "Source, props and dependencies", req: 'kinetic.get({ slug: "hold-to-confirm" })', res: '{\n  file: "hold-to-confirm.tsx", lines: 142,\n  props: ["duration", "onConfirm", "label", "holdingLabel"],\n  deps: ["motion@11"]\n}' },
  { id: "add", name: "kinetic.add", desc: "Write the file into your project", req: 'kinetic.add({ slug: "hold-to-confirm", dir: "components/ui" })', res: '{\n  written: "components/ui/hold-to-confirm.tsx",\n  installed: ["motion@11.3.2"],\n  import: "@/components/ui/hold-to-confirm"\n}' },
  { id: "theme", name: "kinetic.theme", desc: "Read your Tailwind colours and radii", req: 'kinetic.theme({ root: "." })', res: '{\n  config: "tailwind.config.ts",\n  colors: { primary: "#0f766e", destructive: "#dc2626" },\n  radius: "0.75rem", alias: "@/"\n}' },
  { id: "list", name: "kinetic.list", desc: "Every category and what’s new", req: 'kinetic.list({ since: "7d" })', res: '{\n  total: 7,\n  new: ["invite-modal", "usage-meter", "feedback-widget", "file-tree"]\n}' },
];

const FAQ = [
  ["Does it send my code anywhere?", "No. The server runs locally through npx and only reads your Tailwind config and path aliases. Component source comes from the public registry."],
  ["Do I need an account?", "Not for the MCP. An account only keeps your stars and favourites in sync across machines."],
  ["What if I don’t use Tailwind?", "The agent gets plain CSS variables instead and maps them to your styles. It works, you just do a little more review."],
  ["How do I update a component?", "Ask your agent to update it. kinetic.get returns the latest version and the agent merges it with your edits."],
];

export default function McpPage() {
  const [ag, setAg] = useState("claude");
  const [tool, setTool] = useState("search");
  const [open, setOpen] = useState<number | null>(0);
  const agIdx = AGENTS.findIndex((a) => a.id === ag);
  const current = AGENTS[agIdx];

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky relative" style={{ backgroundPosition: "center -40px" }}>
        <SiteNav />
        <div className="flex flex-col items-center px-4 pt-12 text-center md:pt-[72px]">
          <h1 className="disp max-w-[760px] text-balance text-[38px] font-medium leading-[1.05] text-white md:text-[56px]">Your agent already knows every component</h1>
          <p className="mt-5 max-w-[600px] text-balance text-[17px] leading-[1.5] text-white/90 md:text-[19px]">Kinetic MCP gives your coding agent search, source and setup for all {COMPONENT_COUNT} components. It runs on your machine and costs nothing.</p>
          <div className="relative z-[1] mb-[72px] mt-12 w-full max-w-[760px] rounded-[28px] border border-white/80 bg-white p-2 text-left shadow-[0_1px_2px_rgba(10,40,90,.06),0_10px_24px_-12px_rgba(10,40,90,.18)]">
            <div className="ag-seg" role="tablist">
              <div className="ag-ind" style={{ transform: `translateX(${agIdx * 100}%)` }} />
              {AGENTS.map((a) => (
                <button key={a.id} role="tab" aria-selected={ag === a.id} className={`ag-o ${ag === a.id ? "on" : ""}`} onClick={() => setAg(a.id)}>
                  {a.icon}
                  <span className="hidden sm:inline">{a.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-start justify-between gap-4 py-[22px] pb-[18px] pl-6 pr-4">
              <div className="cfg">
                {AGENTS.map((a) => (
                  <Code key={a.id} src={a.code} className={a.id === ag ? "on" : ""} />
                ))}
              </div>
              <CopyButton text={current.copy} />
            </div>
            <div className="mx-2 mb-2 flex min-h-11 items-center gap-2 rounded-2xl bg-[#fafafa] px-4 py-2 text-[13px] text-text-3"><Info />Restart your agent after adding it. Node 18 or newer.</div>
          </div>
        </div>
        <div className="sky-fade !h-[260px]" />
      </div>

      <section className="rise grid items-start gap-10 px-6 pb-16 pt-10 lg:grid-cols-[420px_1fr] lg:gap-14 lg:px-24">
        <div>
          <h2 className="disp text-balance text-[34px] font-medium leading-[1.1] md:text-[40px]">Five tools your agent can call</h2>
          <p className="mt-3.5 text-[17px] leading-[1.55] text-text-2">You never call these yourself. Ask in plain words and the agent picks the right one.</p>
          <div className="mt-7 flex flex-col gap-0.5">
            {TOOLS.map((t) => (
              <button key={t.id} className={`tr ${tool === t.id ? "on" : ""}`} onClick={() => setTool(t.id)}>
                <b>{t.name}</b>
                <span>{t.desc}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="min-w-0 rounded-[28px] border border-border p-2 lg:sticky lg:top-6">
          <div className="rounded-[20px] bg-[#f6f6f6] px-5 py-4 text-[15px] leading-normal">You: “I need something for confirming a destructive action”</div>
          <div className="io px-5 pb-5 pt-6">
            {TOOLS.map((t) => (
              <div key={t.id} className={tool === t.id ? "on" : ""}>
                <div className="lb">Request</div>
                <Code src={t.req} className="!whitespace-pre-wrap !text-[13.5px]" />
                <div className="lb mt-5">Response</div>
                <Code src={t.res} className="!whitespace-pre-wrap !text-[13.5px]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rise grid items-start gap-10 px-6 pb-[120px] pt-10 lg:grid-cols-[420px_1fr] lg:gap-14 lg:px-24">
        <h2 className="disp text-[34px] font-medium leading-[1.1] md:text-[40px]">Questions</h2>
        <div className="border-t border-border">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={`fq ${open === i ? "on" : ""}`}>
              <button className="fq-h" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                {q}
                <Plus />
              </button>
              <div className="fq-b"><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
