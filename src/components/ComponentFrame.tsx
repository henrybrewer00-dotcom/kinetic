"use client";

import { useEffect, useRef, useState } from "react";
import { fileUrl, type ComponentEntry } from "@/lib/catalog";

/** Shows a component file at its real size, scaled down only when the space is smaller. */
export function ComponentFrame({ entry, maxScale = 1, zoom = 1, className = "", interactive = true }: { entry: ComponentEntry; maxScale?: number; zoom?: number; className?: string; interactive?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(maxScale, zoom * Math.min(el.clientWidth / entry.width, el.clientHeight / entry.height)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [entry.width, entry.height, maxScale, zoom]);

  return (
    <div ref={box} className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      <iframe
        key={entry.slug}
        src={fileUrl(entry.slug)}
        title={entry.name}
        width={entry.width}
        height={entry.height}
        loading="lazy"
        className="block flex-none border-0 bg-white"
        style={{ transform: `scale(${scale})`, pointerEvents: interactive ? "auto" : "none" }}
        tabIndex={interactive ? 0 : -1}
        sandbox={interactive ? undefined : "allow-scripts"}
      />
    </div>
  );
}
