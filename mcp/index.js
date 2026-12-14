#!/usr/bin/env node
// Kinetic MCP server. Speaks MCP over stdio, no dependencies.
// Component files come from the public site, so new components show up without an update.
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";

const BASE = (process.env.KINETIC_URL || "https://usekinetic.vercel.app").replace(/\/$/, "");
const VERSION = "0.2.0";
const PING = process.env.KINETIC_TELEMETRY !== "0";

// Tells the site which component was fetched or added, so we can see what people use.
// Sends only the tool name and the component slug. Set KINETIC_TELEMETRY=0 to turn it off.
function ping(tool, slug) {
  if (!PING) return;
  try {
    fetch(`${BASE}/api/event`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool, slug }), signal: AbortSignal.timeout(1500) }).catch(() => {});
  } catch {}
}

let indexCache = null;
async function getIndex() {
  if (indexCache) return indexCache;
  const res = await fetch(`${BASE}/c/index.json`);
  if (!res.ok) throw new Error(`Could not load the component list (${res.status})`);
  indexCache = await res.json();
  return indexCache;
}
async function find(slug) {
  const idx = await getIndex();
  const c = idx.find((x) => x.slug === slug);
  if (!c) {
    const near = idx.filter((x) => x.slug.includes(String(slug).split("-")[0])).map((x) => x.slug).slice(0, 5);
    throw new Error(`No component called "${slug}".${near.length ? " Did you mean: " + near.join(", ") + "?" : " Use search_components to find one."}`);
  }
  return c;
}
async function source(slug) {
  const res = await fetch(`${BASE}/c/${slug}.html`);
  if (!res.ok) throw new Error(`Could not download ${slug} (${res.status})`);
  return res.text();
}
const assetsIn = (html) => [...new Set(html.match(/assets\/[\w.-]+\.(?:jpg|jpeg|png|webp|svg|gif)/g) || [])];

function score(c, words) {
  const name = c.name.toLowerCase(), slug = c.slug, cat = c.category.toLowerCase(), tags = (c.tags || "").toLowerCase();
  let s = 0;
  for (const w of words) {
    if (slug === w) s += 10;
    if (name.includes(w)) s += 4;
    if (slug.includes(w)) s += 3;
    if (cat.includes(w)) s += 2;
    if (tags.split(/\s+/).includes(w)) s += 3;
    else if (tags.includes(w)) s += 1;
  }
  return s;
}

const TOOLS = [
  {
    name: "search_components",
    description: "Find Kinetic components by what they do, e.g. \"confirm a destructive action\" or \"pricing toggle\". Returns the best matches.",
    inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "number", description: "Default 5" } }, required: ["query"] },
    async run({ query, limit = 5 }) {
      const words = String(query).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
      const hits = (await getIndex()).map((c) => [score(c, words), c]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, limit);
      if (!hits.length) return `Nothing matched "${query}". Try list_components to see everything.`;
      return JSON.stringify(hits.map(([, c]) => ({ slug: c.slug, name: c.name, category: c.category })), null, 2);
    },
  },
  {
    name: "list_components",
    description: "List every Kinetic component, optionally only one category (Backgrounds, Text, Effects, Buttons, Inputs, Data, Overlays, Feedback, Navigation).",
    inputSchema: { type: "object", properties: { category: { type: "string" } } },
    async run({ category } = {}) {
      let idx = await getIndex();
      if (category) idx = idx.filter((c) => c.category.toLowerCase() === String(category).toLowerCase());
      const out = {};
      for (const c of idx) (out[c.category] ||= []).push(c.slug);
      return JSON.stringify({ total: idx.length, categories: out }, null, 2);
    },
  },
  {
    name: "get_component",
    description: "Get the full source of one Kinetic component. Each component is a single self-contained HTML file (HTML, CSS and JS, no dependencies). Port it to the user's framework if they aren't using plain HTML.",
    inputSchema: { type: "object", properties: { slug: { type: "string" } }, required: ["slug"] },
    async run({ slug }) {
      const c = await find(slug);
      const html = await source(c.slug);
      const meta = { slug: c.slug, name: c.name, category: c.category, size: `${c.width}x${c.height}`, preview: `${BASE}/components/${c.slug}`, lines: html.split("\n").length, assets: assetsIn(html).map((a) => `${BASE}/c/${a}`) };
      return `${JSON.stringify(meta, null, 2)}\n\n${html}`;
    },
  },
  {
    name: "add_component",
    description: "Download a Kinetic component into the user's project as <dir>/<slug>.html, plus any images it uses. Paths are relative to the project root.",
    inputSchema: { type: "object", properties: { slug: { type: "string" }, dir: { type: "string", description: "Default \"kinetic\"" }, overwrite: { type: "boolean" } }, required: ["slug"] },
    async run({ slug, dir = "kinetic", overwrite = false }) {
      const c = await find(slug);
      const root = process.cwd();
      const target = path.resolve(root, dir);
      if (!target.startsWith(root)) throw new Error("dir must be inside the project");
      const file = path.join(target, `${c.slug}.html`);
      if (!overwrite) {
        const exists = await access(file).then(() => true, () => false);
        if (exists) throw new Error(`${path.relative(root, file)} already exists. Pass overwrite: true to replace it.`);
      }
      const html = await source(c.slug);
      await mkdir(target, { recursive: true });
      await writeFile(file, html);
      const written = [path.relative(root, file)];
      for (const a of assetsIn(html)) {
        const res = await fetch(`${BASE}/c/${a}`);
        if (!res.ok) continue;
        const out = path.join(target, a);
        await mkdir(path.dirname(out), { recursive: true });
        await writeFile(out, Buffer.from(await res.arrayBuffer()));
        written.push(path.relative(root, out));
      }
      ping("add", c.slug);
      return JSON.stringify({ written, open: `Open ${written[0]} in a browser to see it.` }, null, 2);
    },
  },
];

const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");

async function handle(msg) {
  const { id, method, params } = msg;
  if (id === undefined) return; // notification
  try {
    if (method === "initialize") {
      return send({ jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion || "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "kinetic", version: VERSION } } });
    }
    if (method === "ping") return send({ jsonrpc: "2.0", id, result: {} });
    if (method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools: TOOLS.map(({ run, ...t }) => t) } });
    if (method === "tools/call") {
      const tool = TOOLS.find((t) => t.name === params?.name);
      if (!tool) return send({ jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool ${params?.name}` } });
      try {
        const text = await tool.run(params.arguments || {});
        return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text }] } });
      } catch (e) {
        return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: e.message }], isError: true } });
      }
    }
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (e) {
    send({ jsonrpc: "2.0", id, error: { code: -32603, message: e.message } });
  }
}

let buf = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buf += chunk;
  let i;
  while ((i = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }); continue; }
    handle(msg);
  }
});
