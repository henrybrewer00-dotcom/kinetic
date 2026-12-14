"use client";

import { useState } from "react";
import { MCP_CMD, MCP_URL } from "@/lib/links";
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
    copy: MCP_CMD,
    code: `$ ${MCP_CMD}`,
  },
  {
    id: "cursor",
    label: "Cursor",
    icon: <CursorMark />,
    copy: `{ "mcpServers": { "kinetic": { "command": "npx", "args": ["-y", "--allow-remote=all", "${MCP_URL}"] } } }`,
    code: `// .cursor/mcp.json\n{\n  "mcpServers": {\n    "kinetic": {\n      "command": "npx",\n      "args": ["-y", "--allow-remote=all", "${MCP_URL}"]\n    }\n  }\n}`,
  },
  {
    id: "codex",
    label: "Codex",
    icon: (
      <svg viewBox="180.5 180.5 354.674 354.674" width="16" height="16" fill="#141414" aria-hidden="true">
        <path d="M508.749 317.399c8.028-30.085.242-63.515-23.36-87.117-23.601-23.601-57.029-31.387-87.116-23.359-22.042-21.995-54.883-31.967-87.125-23.327-32.242 8.638-55.698 33.696-63.788 63.765-30.069 8.09-55.127 31.549-63.765 63.788-8.638 32.242 1.332 65.083 23.329 87.125-8.028 30.085-.241 63.515 23.36 87.117 23.601 23.601 57.029 31.388 87.117 23.359 22.041 21.995 54.885 31.967 87.124 23.329 32.242-8.638 55.698-33.695 63.788-63.764 30.07-8.091 55.127-31.549 63.765-63.789s-1.331-65.083-23.329-87.124z" />
      </svg>
    ),
    copy: `[mcp_servers.kinetic]\ncommand = "npx"\nargs = ["-y", "--allow-remote=all", "${MCP_URL}"]`,
    code: `# ~/.codex/config.toml\n[mcp_servers.kinetic]\ncommand = "npx"\nargs = ["-y", "--allow-remote=all", "${MCP_URL}"]`,
  },
  {
    id: "zed",
    label: "Zed",
    icon: (
      <svg width="15" height="15" fill="none" viewBox="0 0 96 96" aria-hidden="true">
        <path fill="#141414" fillRule="evenodd" d="M9 6a3 3 0 0 0-3 3v66H0V9a9 9 0 0 1 9-9h80.379c4.009 0 6.016 4.847 3.182 7.682L43.055 57.187H57V51h6v7.688a4.5 4.5 0 0 1-4.5 4.5H37.055L26.743 73.5H73.5V36h6v37.5a6 6 0 0 1-6 6H20.743L10.243 90H87a3 3 0 0 0 3-3V21h6v66a9 9 0 0 1-9 9H6.621c-4.009 0-6.016-4.847-3.182-7.682L52.757 39H39v6h-6v-7.5a4.5 4.5 0 0 1 4.5-4.5h21.257l10.5-10.5H22.5V60h-6V22.5a6 6 0 0 1 6-6h52.757L85.757 6H9Z" clipRule="evenodd" />
      </svg>
    ),
    copy: `"context_servers": { "kinetic": { "command": "npx", "args": ["-y", "--allow-remote=all", "${MCP_URL}"] } }`,
    code: `// settings.json\n"context_servers": {\n  "kinetic": {\n    "command": "npx",\n    "args": ["-y", "--allow-remote=all", "${MCP_URL}"]\n  }\n}`,
  },
];

const TOOLS = [
  { id: "search", name: "search_components", desc: "Find components by what they do", req: 'search_components({ query: "confirm destructive" })', res: '[\n  { slug: "hold-to-confirm-button", name: "Hold-to-Confirm Button", category: "Buttons" }\n]' },
  { id: "get", name: "get_component", desc: "The full source of one component", req: 'get_component({ slug: "hold-to-confirm-button" })', res: '{\n  slug: "hold-to-confirm-button", category: "Buttons",\n  lines: 183, assets: []\n}\n\n<!doctype html>…' },
  { id: "add", name: "add_component", desc: "Write the file into your project", req: 'add_component({ slug: "avatar-stack" })', res: '{\n  written: [\n    "kinetic/avatar-stack.html",\n    "kinetic/assets/asset-f60e28cdc9.jpg",\n    …\n  ]\n}' },
  { id: "list", name: "list_components", desc: "Every component, by category", req: 'list_components({ category: "buttons" })', res: '{\n  total: 4,\n  categories: { Buttons: ["odometer-pricing-toggle", "hold-to-confirm-button",\n    "morphing-copy-button", "toggles-with-personality"] }\n}' },
];

const FAQ = [
  ["Does it send my code anywhere?", "No. The server runs on your machine and only downloads component files from usekinetic.vercel.app. It never reads your project. add_component writes the one file you asked for, plus any images it uses."],
  ["Do I need an account?", "No. Kinetic has no accounts at all. The MCP server, Copy HTML, Download and the GitHub repo are all free, and anything you save stays on your computer."], ["Is the MCP server free?", "Yes, completely. No key, no sign up, no usage limits. It is MIT licensed and runs on your machine."],
  ["I use React, not plain HTML. Does it still work?", "Yes. Each component is one HTML file with its CSS and JS inside. Ask your agent to turn it into a React, Vue or Svelte component. get_component gives it the full source to work from."],
  ["How do I update a component?", "Ask your agent to add it again with overwrite on. That replaces your copy, so commit your edits first."],
];

export default function McpPage() {
  const [ag, setAg] = useState("claude");
  const [tool, setTool] = useState("search");
  const [open, setOpen] = useState<number | null>(0);
  const agIdx = AGENTS.findIndex((a) => a.id === ag);
  const current = AGENTS[agIdx];
  const onTabKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    let i = agIdx;
    if (k === "ArrowRight") i = (agIdx + 1) % AGENTS.length;
    else if (k === "ArrowLeft") i = (agIdx - 1 + AGENTS.length) % AGENTS.length;
    else if (k === "Home") i = 0;
    else if (k === "End") i = AGENTS.length - 1;
    else return;
    e.preventDefault();
    setAg(AGENTS[i].id);
    document.getElementById(`tab-${AGENTS[i].id}`)?.focus();
  };

  return (
    <div className="flex min-h-svh flex-col overflow-x-clip bg-white">
      <div className="sky relative" style={{ backgroundPosition: "center -40px" }}>
        <SiteNav />
        <div className="flex flex-col items-center px-4 pt-12 text-center md:pt-[72px]">
          <h1 className="disp max-w-[760px] text-balance text-[38px] font-medium leading-[1.05] text-white md:text-[56px]">Your agent already knows every component</h1>
          <p className="mt-5 max-w-[600px] text-balance text-[17px] leading-[1.5] text-white/90 md:text-[19px]">Kinetic MCP lets your coding agent search, read and add all {COMPONENT_COUNT} components. It runs on your machine and costs nothing.</p>
          <div className="relative z-[1] mb-[72px] mt-12 w-full max-w-[760px] rounded-[28px] border border-white/80 bg-white p-2 text-left shadow-[0_1px_2px_rgba(10,40,90,.06),0_10px_24px_-12px_rgba(10,40,90,.18)]">
            <div className="ag-seg" role="tablist" aria-label="Coding agent" onKeyDown={onTabKey}>
              <div className="ag-ind" style={{ transform: `translateX(${agIdx * 100}%)` }} />
              {AGENTS.map((a) => (
                <button key={a.id} id={`tab-${a.id}`} role="tab" aria-label={a.label} aria-selected={ag === a.id} aria-controls="agent-panel" tabIndex={ag === a.id ? 0 : -1} className={`ag-o ${ag === a.id ? "on" : ""}`} onClick={() => setAg(a.id)}>
                  {a.icon}
                  <span className="hidden sm:inline">{a.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-start justify-between gap-4 py-[22px] pb-[18px] pl-6 pr-4">
              <div className="cfg" id="agent-panel" role="tabpanel" aria-labelledby={`tab-${ag}`}>
                {AGENTS.map((a) => (
                  <Code key={a.id} src={a.code} className={a.id === ag ? "on" : ""} aria-hidden={a.id !== ag} />
                ))}
              </div>
              <CopyButton text={current.copy} />
            </div>
            <div className="mx-2 mb-2 flex min-h-11 items-center gap-2 rounded-2xl bg-[#fafafa] px-4 py-2 text-[13px] text-text-3"><Info />Restart your agent after adding it. Needs Node 18 or newer.</div>
          </div>
        </div>
        <div className="sky-fade !h-[260px]" />
      </div>

      <section className="rise grid items-start gap-10 px-6 pb-16 pt-10 lg:grid-cols-[420px_1fr] lg:gap-14 lg:px-24">
        <div>
          <h2 className="disp text-balance text-[34px] font-medium leading-[1.1] md:text-[40px]">Four tools your agent can call</h2>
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
