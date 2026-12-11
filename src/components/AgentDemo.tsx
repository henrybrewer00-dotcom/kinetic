"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "!<>-_\\/[]{}=+*^?#01";

/** One timed piece of the transcript: text that decodes in starting at `at` ms. */
type Piece = { at: number; text: string };

/** Text that types in with a short scramble trail ahead of the cursor. */
function Decode({ piece, t, caret = false }: { piece: Piece; t: number; caret?: boolean }) {
  const { at, text } = piece;
  const speed = 26; // ms per character
  const n = Math.floor((t - at) / speed);
  if (t < at) return <span className="invisible">{text}</span>;
  if (n >= text.length + 4) return <>{text}</>;
  const done = text.slice(0, Math.max(0, n));
  let trail = "";
  for (let i = Math.max(0, n); i < Math.min(text.length, n + 4); i++) {
    const ch = text[i];
    trail += ch === " " ? " " : GLYPHS[(i * 7 + Math.floor(t / 45)) % GLYPHS.length];
  }
  const rest = text.slice(Math.min(text.length, n + 4));
  return (
    <>
      {done}
      <span className="text-[#1a6dff]">{trail}</span>
      {caret && <span className="ml-px inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-text" />}
      <span className="invisible">{rest}</span>
    </>
  );
}

const dur = (s: string) => s.length * 26 + 140;

export function AgentDemo() {
  const box = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(-1);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setT(1e9); return; }
    let raf = 0, start = 0;
    const loop = (now: number) => {
      if (!start) start = now;
      const v = now - start;
      setT(v);
      if (v < 9000) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) { start = 0; raf = requestAnimationFrame(loop); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // build the timeline
  let at = 0;
  const seq = (...texts: string[]) => texts.map((text) => { const p = { at, text }; at += dur(text); return p; });
  const prompt = seq("Add a hold to delete button to the danger zone in project settings");
  at += 250;
  const l1 = seq("search_components ", "\"delete confirm\"");
  const l2 = seq("hold-to-confirm-button");
  const l3 = seq("get_component ", "\"hold-to-confirm-button\"");
  const l4 = seq("Write components/HoldToConfirm.tsx");
  const l5 = seq("Edit app/settings/danger-zone.tsx");
  at += 120;
  const d1 = seq("− <Button variant=\"destructive\" onClick={remove}>");
  const d2 = seq("+ <HoldToConfirm duration={1400} onConfirm={remove}>");
  const d3 = seq("Delete project");

  const dot = (p: Piece) => <span className={`text-[#d97757] transition-opacity duration-200 ${t >= p.at ? "opacity-100" : "opacity-0"}`}>●</span>;
  const show = (p: Piece) => (t >= p.at ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1");

  return (
    <div ref={box} className="mono flex flex-col overflow-x-auto px-6 py-7 text-[14px] leading-[1.8] text-[#3a3a3a] md:px-8" aria-label="Your agent adds hold-to-confirm-button from Kinetic">
      <div className="rounded-xl bg-[#f6f6f6] px-4 py-3 font-sans text-[15px] leading-normal text-text">
        <Decode piece={prompt[0]} t={t} caret />
      </div>
      <div className="mt-[18px] whitespace-nowrap">{dot(l1[0])} <Decode piece={l1[0]} t={t} /><span className="text-[#8a8a8a]"><Decode piece={l1[1]} t={t} /></span></div>
      <div className="whitespace-nowrap pl-[18px] text-[#8a8a8a]"><Decode piece={l2[0]} t={t} /></div>
      <div className="whitespace-nowrap">{dot(l3[0])} <Decode piece={l3[0]} t={t} /><span className="text-[#8a8a8a]"><Decode piece={l3[1]} t={t} /></span></div>
      <div className="whitespace-nowrap">{dot(l4[0])} <Decode piece={l4[0]} t={t} /></div>
      <div className="whitespace-nowrap">{dot(l5[0])} <Decode piece={l5[0]} t={t} /></div>
      <div className={`mt-2.5 overflow-hidden whitespace-nowrap rounded-xl border border-border text-[13px] leading-[1.9] transition duration-300 ${show(d1[0])}`}>
        <div className="bg-danger-soft px-3.5 text-[#a42a21]"><Decode piece={d1[0]} t={t} /></div>
        <div className={`px-3.5 text-[#11713a] transition-colors duration-300 ${t >= d2[0].at ? "bg-success-soft" : ""}`}><Decode piece={d2[0]} t={t} /></div>
        <div className="px-3.5 text-[#8a8a8a]"><Decode piece={d3[0]} t={t} /></div>
      </div>
    </div>
  );
}
