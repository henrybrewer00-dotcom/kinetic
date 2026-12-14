"use client";

import { track } from "@vercel/analytics";
import { fileUrl, type ComponentEntry } from "./catalog";

const SITE = "https://usekinetic.vercel.app";
const cache = new Map<string, Promise<string>>();

/** Component source, fetched once. Images point at the site so the file works anywhere. */
export function getSource(slug: string) {
  if (!cache.has(slug)) {
    cache.set(slug, fetch(fileUrl(slug)).then((r) => r.text()).then((t) => t.replace(/(["'(])assets\//g, `$1${SITE}/c/assets/`)));
  }
  return cache.get(slug)!;
}

/** A prompt you can paste straight into Claude Code, Cursor, Codex or any other agent. */
export function agentPrompt(entry: ComponentEntry, html: string) {
  return `Add the Kinetic "${entry.name}" component to this project.

Preview: ${SITE}/components/${entry.slug}

The full source is below. It is one self-contained HTML file with its CSS and JS inline and no dependencies.
- If this project uses a framework (React, Vue, Svelte, etc.), turn it into a component that follows the project's conventions and styling setup.
- If it's plain HTML, save it as kinetic/${entry.slug}.html.
- Keep the animation timing and interactions the same, and keep the prefers-reduced-motion handling.
- Swap the placeholder text and data for whatever fits where I'm using it.

\`\`\`html
${html}
\`\`\`
`;
}

/** Writes text to the clipboard. Works after an await in Safari by handing it a promise. */
export async function copyText(text: string | Promise<string>) {
  try {
    if (typeof ClipboardItem !== "undefined" && text instanceof Promise) {
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": text.then((t) => new Blob([t], { type: "text/plain" })) })]);
      return true;
    }
    await navigator.clipboard.writeText(await text);
    return true;
  } catch {
    try { await navigator.clipboard.writeText(await text); return true; } catch { return false; }
  }
}

export function trackCopy(component: string, kind: "html" | "agent", where: string) {
  track("copy", { component, kind: `${kind} · ${where}` });
}

/** Saves the component as <slug>.html on the visitor's computer and counts the download. */
export async function downloadFile(slug: string, where: "page" | "home" | "library") {
  try {
    const html = await getSource(slug);
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    track("download", { slug, where });
    return true;
  } catch {
    return false;
  }
}
