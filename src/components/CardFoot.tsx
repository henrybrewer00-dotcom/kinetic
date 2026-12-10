"use client";

import { useState } from "react";
import { Copy, Star, Tick } from "./Icons";
import { useCopy } from "./CopyButton";

/** Footer of a landing card: name, category, a star counter and "Copy prompt". */
export function CardFoot({ name, meta, stars, slug }: { name: string; meta: string; stars: number; slug: string }) {
  const [starred, setStarred] = useState(false);
  const { ok, copy } = useCopy(`Use the kinetic MCP to add ${slug}`);
  return (
    <div className="qf">
      <span className="qn">{name}</span>
      <span className="qm">{meta}</span>
      <span className="flex-1" />
      <button className={`ib star ${starred ? "on" : ""}`} aria-pressed={starred} onClick={() => setStarred((s) => !s)}>
        <Star size={16} filled={starred} />
        {(stars + (starred ? 1 : 0)).toLocaleString("en-US")}
      </button>
      <button className="ib text-text" onClick={copy}>
        {ok ? <Tick size={16} /> : <Copy size={16} />}
        {ok ? "Copied" : "Copy prompt"}
      </button>
    </div>
  );
}
