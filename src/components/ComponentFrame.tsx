"use client";

import { useEffect, useRef, useState } from "react";
import { fileUrl, type ComponentEntry } from "@/lib/catalog";

/** Shows a component file at its real size, scaled down only when the space is smaller. */
export function ComponentFrame({ entry, maxScale = 1, zoom = 1, fill = false, className = "", interactive = true }: { entry: ComponentEntry; maxScale?: number; zoom?: number; fill?: boolean; className?: string; interactive?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [box2, setBox2] = useState<{ w: number; h: number } | null>(null);
  // only run a preview while it is near the screen, so a page of 50 live components stays smooth
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      if (fill) {
        // scale to the card height, then widen the frame so the component spans the whole card
        const sc = Math.min(maxScale, zoom * el.clientHeight / entry.height);
        setScale(sc);
        setBox2({ w: Math.max(entry.width, el.clientWidth / sc), h: el.clientHeight / sc });
      } else setScale(Math.min(maxScale, zoom * Math.min(el.clientWidth / entry.width, el.clientHeight / entry.height)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [entry.width, entry.height, maxScale, zoom, fill]);

  return (
    <div ref={box} className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      {near && (
      <iframe
        key={entry.slug}
        src={fileUrl(entry.slug)}
        title={entry.name}
        width={box2?.w ?? entry.width}
        height={box2?.h ?? entry.height}
        loading="lazy"
        onLoad={(e) => {
          if (!fill) return;
          try {
            const doc = (e.currentTarget as HTMLIFrameElement).contentDocument;
            const wrap = doc?.querySelector<HTMLElement>(".__root");
            const root = wrap?.firstElementChild as HTMLElement | null;
            if (wrap && root) {
              wrap.style.height = "100%";
              root.style.width = "100%";
              root.style.height = "100%";
              doc!.defaultView?.dispatchEvent(new Event("resize"));
            }
          } catch {}
        }}
        className="cf-in block flex-none border-0 bg-white"
        style={{ transform: `scale(${scale})`, pointerEvents: interactive ? "auto" : "none" }}
        tabIndex={interactive ? 0 : -1}
        sandbox={interactive ? undefined : "allow-scripts"}
      />
      )}
    </div>
  );
}
