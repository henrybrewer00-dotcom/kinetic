// Copies components/ into public/c/ so the site can serve each component file as-is.
import { cpSync, rmSync } from "node:fs";

rmSync("public/c", { recursive: true, force: true });
cpSync("components", "public/c", { recursive: true });
