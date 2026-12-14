import { NextResponse } from "next/server";
import { track } from "@vercel/analytics/server";
import { CATALOG, bySlug } from "@/lib/catalog";
import { SITE } from "@/lib/site";

// Kinetic's hosted MCP server (streamable HTTP, stateless, JSON responses).
// Clients connect to https://usekinetic.vercel.app/mcp, which next.config rewrites here.
// Free: no key, no account, no limits.

type Msg = { jsonrpc: "2.0"; id?: string | number | null; method?: string; params?: Record<string, unknown> };

const VERSION = "1.0.0";

async function source(origin: string, slug: string) {
  const res = await fetch(`${origin}/c/${slug}.html`);
  if (!res.ok) throw new Error(`Couldn't load ${slug}`);
  return (await res.text()).replace(/(["'(])assets\//g, `$1${SITE}/c/assets/`);
}

function find(slug: unknown) {
  const c = bySlug(String(slug || "").trim().toLowerCase().replace(/\.html$/, ""));
  if (!c) throw new Error(`No component called "${slug}". Use search_components or list_components to find one.`);
  return c;
}

const TOOLS = [
  {
    name: "search_components",
    description: "Search Kinetic's free animated UI components by what they do, e.g. \"delete confirm\", \"pricing toggle\", \"hero background\".",
    inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
  },
  {
    name: "list_components",
    description: "List every Kinetic component, grouped by category.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_component",
    description: "Get the full source of one Kinetic component: a single self-contained HTML file with its CSS and JS inline, no dependencies.",
    inputSchema: { type: "object", properties: { slug: { type: "string" } }, required: ["slug"] },
  },
  {
    name: "add_component",
    description: "Get a Kinetic component ready to add to the user's project. Returns the file to write (default kinetic/<slug>.html) and how to adapt it if the project uses a framework.",
    inputSchema: { type: "object", properties: { slug: { type: "string" }, dir: { type: "string", description: "Folder for plain HTML projects. Default \"kinetic\"." } }, required: ["slug"] },
  },
];

async function call(origin: string, name: string, args: Record<string, unknown>) {
  if (name === "search_components") {
    const words = String(args.query || "").toLowerCase().split(/\s+/).filter(Boolean);
    const scored = CATALOG.map((c) => {
      const hay = `${c.slug} ${c.name} ${c.category} ${c.tags ?? ""}`.toLowerCase();
      return { c, s: words.reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0) };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 10);
    if (!scored.length) return "Nothing matched. Try list_components.";
    return scored.map(({ c }) => `${c.slug}: ${c.name} (${c.category}). ${c.tags ?? ""}`).join("\n");
  }
  if (name === "list_components") {
    const cats = [...new Set(CATALOG.map((c) => c.category))];
    return cats.map((cat) => `${cat}\n` + CATALOG.filter((c) => c.category === cat).map((c) => `  ${c.slug}: ${c.name}`).join("\n")).join("\n\n");
  }
  if (name === "get_component") {
    const c = find(args.slug);
    const html = await source(origin, c.slug);
    try { await track("mcp_get", { slug: c.slug, via: "http" }); } catch {}
    return html;
  }
  if (name === "add_component") {
    const c = find(args.slug);
    const dir = String(args.dir || "kinetic").replace(/^\/+|\/+$/g, "") || "kinetic";
    const html = await source(origin, c.slug);
    try { await track("mcp_add", { slug: c.slug, via: "http" }); } catch {}
    return `Add the Kinetic "${c.name}" component (${SITE}/components/${c.slug}).

- Plain HTML project: write the file below to ${dir}/${c.slug}.html exactly as is.
- Framework project (React, Vue, Svelte, etc.): turn it into a component that follows the project's conventions. Keep the animation timing, interactions and prefers-reduced-motion handling.
- Image URLs already point at ${SITE}, so they work anywhere.

\`\`\`html
${html}
\`\`\``;
  }
  throw new Error(`Unknown tool ${name}`);
}

async function handle(origin: string, m: Msg): Promise<object | null> {
  const id = m.id ?? null;
  if (m.id === undefined) return null; // notifications get no reply
  try {
    switch (m.method) {
      case "initialize":
        return { jsonrpc: "2.0", id, result: { protocolVersion: (m.params?.protocolVersion as string) || "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "kinetic", version: VERSION }, instructions: "Kinetic is a free library of animated UI components. Search, then add_component to put one in the project." } };
      case "ping":
        return { jsonrpc: "2.0", id, result: {} };
      case "tools/list":
        return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
      case "tools/call": {
        const name = String(m.params?.name || "");
        const args = (m.params?.arguments as Record<string, unknown>) || {};
        try {
          return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: await call(origin, name, args) }] } };
        } catch (e) {
          return { jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: (e as Error).message }] } };
        }
      }
      default:
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${m.method}` } };
    }
  } catch (e) {
    return { jsonrpc: "2.0", id, error: { code: -32603, message: (e as Error).message } };
  }
}

export async function POST(req: Request) {
  const origin = new URL(req.url).origin;
  let body: Msg | Msg[];
  try { body = await req.json(); } catch {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
  }
  const list = Array.isArray(body) ? body : [body];
  if (list.some((m) => m.method === "initialize")) {
    const agent = (req.headers.get("user-agent") || "unknown").split(" ")[0].slice(0, 60);
    try { await track("mcp_install", { client: agent, via: "http" }); } catch {}
  }
  const out = (await Promise.all(list.map((m) => handle(origin, m)))).filter(Boolean);
  if (!out.length) return new NextResponse(null, { status: 202 });
  return NextResponse.json(Array.isArray(body) ? out : out[0], { headers: { "cache-control": "no-store" } });
}

// No server-sent stream: every reply comes back on the POST.
export function GET() {
  return new NextResponse("Kinetic MCP: POST JSON-RPC here. Setup: https://usekinetic.vercel.app/mcp", { status: 405, headers: { allow: "POST" } });
}

export function DELETE() {
  return new NextResponse(null, { status: 405, headers: { allow: "POST" } });
}
