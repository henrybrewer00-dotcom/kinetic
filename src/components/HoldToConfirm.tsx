"use client";

import { useEffect, useRef, useState } from "react";

/** Press and hold (pointer, Enter or Space) until the bar fills; an Undo appears afterwards. */
export function HoldToConfirm({
  label = "Hold to delete",
  holdingLabel = "Keep holding…",
  project = "acme-web",
  duration = 1400,
  compact = false,
  width = 248,
  height = 52,
}: {
  label?: string;
  holdingLabel?: string;
  project?: string;
  duration?: number;
  compact?: boolean;
  width?: number;
  height?: number;
}) {
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const active = useRef(false);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = () => {
    if (active.current || done) return;
    active.current = true;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      active.current = false;
      setHolding(false);
      setDone(true);
    }, duration);
  };
  const stop = () => {
    if (!active.current) return;
    active.current = false;
    window.clearTimeout(timer.current);
    setHolding(false);
  };

  return (
    <div className={`mh ${compact ? "compact" : ""} ${holding ? "holding" : ""} ${done ? "done" : ""}`} style={{ width, height, maxWidth: "100%" }}>
      <div className="mh-r">
        <span>
          <b>{project}</b> deleted
        </span>
        <button onClick={() => { setDone(false); setHolding(false); }}>Undo</button>
      </div>
      <div
        className="mh-b"
        role="button"
        tabIndex={0}
        aria-label={label}
        onPointerDown={(e) => {
          if (e.button > 0) return;
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); }
        }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
        onBlur={stop}
      >
        <div className="mh-f" />
        <div className="mh-t">
          <span className="a">{label}</span>
          <span className="b">{holdingLabel}</span>
        </div>
      </div>
    </div>
  );
}
