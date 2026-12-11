"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Copy, Tick } from "./Icons";
import { bySlug } from "@/lib/catalog";
import { agentPrompt, copyText, getSource, trackCopy } from "@/lib/copy";

/** Footer of a landing card: name, category, open and copy. */
export function CardFoot({ slug }: { slug: string }) {
  const c = bySlug(slug)!;
  const [ok, setOk] = useState<"" | "html" | "agent">("");
  useEffect(() => { getSource(slug).catch(() => {}); }, [slug]);
  const copy = async (kind: "html" | "agent") => {
    const text = kind === "html" ? getSource(slug) : getSource(slug).then((h) => agentPrompt(c, h));
    if (await copyText(text)) {
      setOk(kind);
      trackCopy(slug, kind, "home");
      window.setTimeout(() => setOk(""), 1600);
    }
  };
  return (
    <div className="qf">
      <Link href={`/components/${slug}`} className="qn no-underline text-text hover:underline">{c.name}</Link>
      <span className="qm">{c.category}</span>
      <span className="flex-1" />
      <button className="ib text-text" onClick={() => copy("html")} aria-label={ok === "html" ? `Copied ${c.name}` : `Copy HTML for ${c.name}`}>
        {ok === "html" ? <Tick size={16} /> : <Copy size={16} />}
        {ok === "html" ? "Copied" : "HTML"}
      </button>
      <button className="ib text-text" onClick={() => copy("agent")} aria-label={ok === "agent" ? "Copied prompt for your agent" : `Copy ${c.name} as a prompt for your coding agent`}>
        {ok === "agent" ? <Tick size={16} /> : <Copy size={16} />}
        {ok === "agent" ? "Copied" : "For agent"}
      </button>
    </div>
  );
}
