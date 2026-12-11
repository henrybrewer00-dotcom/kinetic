"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { Copy, Tick } from "./Icons";

export function useCopy(text: string, ms = 1600) {
  const [ok, setOk] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const copy = () => {
    navigator.clipboard?.writeText(text).catch(() => {});
    track("copy_command", { page: window.location.pathname, what: text.length > 60 ? `${text.slice(0, 57)}…` : text });
    setOk(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setOk(false), ms);
  };
  return { ok, copy };
}

/** Icon button that copies `text` and flips to a tick. */
export function CopyButton({ text }: { text: string }) {
  const { ok, copy } = useCopy(text);
  return (
    <button className="cpb" aria-label={ok ? "Copied" : "Copy"} onClick={copy}>
      {ok ? <Tick size={18} className="text-text" /> : <Copy size={18} />}
      <span className="sr-only" role="status">{ok ? "Copied" : ""}</span>
    </button>
  );
}

/** The morphing "Copied!" pill from the landing hero. */
export function MorphCopy({ text }: { text: string }) {
  const { ok, copy } = useCopy(text, 2000);
  return (
    <button aria-label={ok ? "Copied" : "Copy command"} className={`cp ${ok ? "on" : ""}`} onClick={copy}>
      <span className="cp-ic" style={{ order: 1 }}>
        <Copy className="ic-copy" />
        <svg className="ic-chk" width="18" height="18" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <span className="cp-t" style={{ order: 2 }}>Copied!</span>
      <span className="sr-only" role="status">{ok ? "Copied" : ""}</span>
    </button>
  );
}
