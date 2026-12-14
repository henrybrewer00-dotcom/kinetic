// Copies components/ into public/c/ so the site can serve each component file as-is,
// packs the MCP server into public/dl/kinetic-mcp.tgz (served through /kinetic-mcp.tgz, which counts installs),
// and writes public/llms.txt for AI agents.
import { cpSync, rmSync, renameSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

rmSync("public/c", { recursive: true, force: true });
cpSync("components", "public/c", { recursive: true });

mkdirSync("public/dl", { recursive: true });
const packed = execSync("npm pack ./mcp --pack-destination public/dl --silent").toString().trim().split("\n").pop();
renameSync(`public/dl/${packed}`, "public/dl/kinetic-mcp.tgz");

// llms.txt: a plain map of the site for AI agents, built from the same index the site uses.
const SITE = "https://usekinetic.vercel.app";
const index = JSON.parse(readFileSync("components/index.json", "utf8"));
const cats = [...new Set(index.map((c) => c.category))];
const lines = [
  "# Kinetic",
  "",
  `> ${index.length} free, open source (MIT) animated UI components. Each component is one self-contained HTML file with its CSS and JS inline and no dependencies. No sign up and no account. A free MCP server lets coding agents search and add components.`,
  "",
  "## Use it",
  "",
  `- Install the MCP server (free, no key): \`claude mcp add kinetic -- npx -y --allow-remote=all ${SITE}/kinetic-mcp.tgz\``,
  `- Raw component file: ${SITE}/c/<slug>.html`,
  `- Component index (JSON): ${SITE}/c/index.json`,
  `- MCP setup for Cursor, Codex and Zed: ${SITE}/mcp`,
  `- Docs: ${SITE}/docs`,
  `- Source: https://github.com/henrybrewer00-dotcom/kinetic`,
  "",
  ...cats.flatMap((cat) => ["## " + cat, "", ...index.filter((c) => c.category === cat).map((c) => `- [${c.name}](${SITE}/c/${c.slug}.html): ${c.tags || c.category}. Page: ${SITE}/components/${c.slug}`), ""]),
];
writeFileSync("public/llms.txt", lines.join("\n"));
