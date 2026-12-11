"use client";

import { useEffect, useRef, useState } from "react";
import { fileUrl, type ComponentEntry } from "@/lib/catalog";

/** Shows a component file at its real size, scaled down only when the space is smaller. */
export function ComponentFrame({ entry, maxScale = 1, zoom = 1, fill = false, className = "", interactive = true, eager = false }: { entry: ComponentEntry; maxScale?: number; zoom?: number; fill?: boolean; className?: string; interactive?: boolean; eager?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [box2, setBox2] = useState<{ w: number; h: number } | null>(null);
  // load a preview once it gets near the screen and keep it, so scrolling back never shows a blank card.
  // eager previews (above the fold) are in the server HTML and start loading with the page.
  const [near, setNear] = useState(eager);
  useEffect(() => {
    const el = box.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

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
        loading={eager ? "eager" : "lazy"}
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
