"use client";

import Link from "next/link";
import { useState } from "react";
import { Copy, Tick } from "./Icons";
import { bySlug, fileUrl } from "@/lib/catalog";

/** Footer of a landing card: name, category, open and copy. */
export function CardFoot({ slug }: { slug: string }) {
  const c = bySlug(slug)!;
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(await (await fetch(fileUrl(slug))).text());
      setOk(true);
      window.setTimeout(() => setOk(false), 1600);
    } catch {}
  };
  return (
    <div className="qf">
      <Link href={`/components/${slug}`} className="qn no-underline text-text hover:underline">{c.name}</Link>
      <span className="qm">{c.category}</span>
      <span className="flex-1" />
      <button className="ib text-text" onClick={copy} aria-label={ok ? `Copied ${c.name}` : `Copy HTML for ${c.name}`}>
        {ok ? <Tick size={16} /> : <Copy size={16} />}
        {ok ? "Copied" : "Copy HTML"}
      </button>
    </div>
  );
}
