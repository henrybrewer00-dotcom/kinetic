"use client";

import Link from "next/link";
import { ComponentFrame } from "./ComponentFrame";
import type { ComponentEntry } from "@/lib/catalog";

/** A live preview card. The whole card links to the component page. */
export function Tile({ entry }: { entry: ComponentEntry }) {
  return (
    <Link href={`/components/${entry.slug}`} className="tile group" aria-label={entry.name}>
      <div className="tile-stage">
        <ComponentFrame entry={entry} interactive={false} maxScale={1} zoom={1.12} className="h-full w-full" />
      </div>
      <div className="flex items-start gap-2 px-1 pt-3">
        <span className="min-w-0 text-[14.5px] font-medium leading-[1.35] text-text">{entry.name}</span>
        <span className="ml-auto flex-none text-[13px] text-text-3">{entry.category}</span>
      </div>
    </Link>
  );
}
