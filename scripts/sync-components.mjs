// Copies components/ into public/c/ so the site can serve each component file as-is,
// and packs the MCP server into public/kinetic-mcp.tgz so `npx -y <url>` can run it.
import { cpSync, rmSync, renameSync } from "node:fs";
import { execSync } from "node:child_process";

rmSync("public/c", { recursive: true, force: true });
cpSync("components", "public/c", { recursive: true });

const packed = execSync("npm pack ./mcp --pack-destination public --silent").toString().trim().split("\n").pop();
renameSync(`public/${packed}`, "public/kinetic-mcp.tgz");
