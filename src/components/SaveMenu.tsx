"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLibrary } from "@/lib/library";
import { Heart, Plus, Tick } from "./Icons";

/** Save button with a folder picker. Saving needs an account; copying never does. */
export function SaveMenu({ slug, onMessage }: { slug: string; onMessage: (m: string) => void }) {
  const L = useLibrary();
  const [open, setOpen] = useState(false);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const saved = L.isSaved(slug);
  const current = L.folderOf(slug);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) { setOpen(false); setNaming(false); } };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setNaming(false); } };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  const click = () => {
    if (!L.signedIn) { onMessage("Sign in to save. Copying never needs an account."); return; }
    if (!saved) { L.save(slug, null); onMessage("Saved to your library"); }
    setOpen((o) => !o);
  };
  const pick = (folder: string | null, label: string) => { L.move(slug, folder); onMessage(`Moved to ${label}`); setOpen(false); };
  const create = () => {
    if (!name.trim()) return;
    const id = L.createFolder(name);
    L.move(slug, id);
    onMessage(`Saved to ${name.trim()}`);
    setName(""); setNaming(false); setOpen(false);
  };

  return (
    <div ref={wrap} className="relative">
      <button className={`lib-btn ${saved ? "on" : ""}`} aria-haspopup="menu" aria-expanded={open} onClick={click}>
        <Heart size={16} filled={saved} />{saved ? "Saved" : "Save"}
      </button>
      {open && (
        <div role="menu" className="save-menu">
          <div className="px-2.5 pb-1 pt-1.5 text-[12px] font-medium text-text-3">Save to</div>
          <button role="menuitemradio" aria-checked={current === null} className="sm-item" onClick={() => pick(null, "your library")}>
            <span className="flex-1 text-left">Library</span>{current === null && <Tick size={15} />}
          </button>
          {L.lib.folders.map((f) => (
            <button key={f.id} role="menuitemradio" aria-checked={current === f.id} className="sm-item" onClick={() => pick(f.id, f.name)}>
              <FolderIcon /><span className="min-w-0 flex-1 truncate text-left">{f.name}</span>{current === f.id && <Tick size={15} />}
            </button>
          ))}
          {naming ? (
            <form className="flex gap-1.5 p-1.5" onSubmit={(e) => { e.preventDefault(); create(); }}>
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Folder name" maxLength={40} aria-label="New folder name" className="h-8 min-w-0 flex-1 rounded-lg border border-border px-2.5 text-[13.5px] outline-none focus:border-accent" />
              <button className="h-8 rounded-lg bg-text px-2.5 text-[13px] font-medium text-white disabled:opacity-40" disabled={!name.trim()}>Add</button>
            </form>
          ) : (
            <button className="sm-item text-text-2" onClick={() => setNaming(true)}><Plus size={16} /><span className="flex-1 text-left">New folder</span></button>
          )}
          <div className="my-1 h-px bg-border" />
          <Link href="/library" className="sm-item no-underline text-text">Open library</Link>
          <button className="sm-item text-danger" onClick={() => { L.remove(slug); onMessage("Removed from your library"); setOpen(false); }}>Remove</button>
        </div>
      )}
    </div>
  );
}

export const FolderIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2 2.2h7.4A2.5 2.5 0 0 1 21 9.7v7.8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
  </svg>
);
