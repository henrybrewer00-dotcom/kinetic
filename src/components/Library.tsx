"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteNav } from "./SiteNav";
import { Tile } from "./Tile";
import { FolderIcon } from "./SaveMenu";
import { useLibrary } from "@/lib/library";
import { bySlug } from "@/lib/catalog";
import { Close, Heart, Plus } from "./Icons";

export function Library() {
  const L = useLibrary();
  const [sel, setSel] = useState<string | null>(null); // null = everything
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const [renaming, setRenaming] = useState(false);

  const folder = L.lib.folders.find((f) => f.id === sel) ?? null;
  const items = [...L.lib.items].sort((a, b) => b.at - a.at).filter((i) => (sel ? i.folder === sel : true));
  const count = (id: string) => L.lib.items.filter((i) => i.folder === id).length;

  const create = () => {
    if (!name.trim()) return;
    const id = L.createFolder(name);
    setName(""); setNaming(false); setSel(id);
  };

  return (
    <div className="min-h-svh bg-white">
      <div className="sticky top-0 z-20" style={{ background: "linear-gradient(180deg,#2b7bff,#1a6dff)" }}>
        <SiteNav className="!h-[60px] !px-5" />
      </div>

      {!L.ready ? null : !L.signedIn ? (
        <main className="mx-auto flex max-w-[460px] flex-col items-center px-6 pt-28 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-surface-2 text-text-2"><Heart size={22} /></span>
          <h1 className="disp mt-5 text-[28px] font-medium tracking-[-0.02em]">Your library</h1>
          <p className="mt-2 text-[15.5px] leading-[1.5] text-text-2">Sign in to save components and sort them into folders. Copying never needs an account.</p>
          <div className="mt-6 flex gap-2.5">
            <Link href="/signin" className="gb">Sign in</Link>
            <Link href="/components" className="lib-btn !h-[44px] !rounded-xl !px-4">Browse components</Link>
          </div>
        </main>
      ) : (
        <div className="flex">
          <aside className="sticky top-[60px] hidden h-[calc(100svh-60px)] w-[248px] flex-none flex-col border-r border-border px-3 py-3 md:flex">
            <button className={`side-item ${sel === null ? "on" : ""}`} onClick={() => setSel(null)}>
              <Heart size={16} /><span className="flex-1 text-left">All saved</span><span className="n">{L.lib.items.length}</span>
            </button>
            <div className="px-2.5 pb-1.5 pt-4 text-[12px] font-medium text-text-3">Folders</div>
            {L.lib.folders.map((f) => (
              <button key={f.id} className={`side-item ${sel === f.id ? "on" : ""}`} onClick={() => { setSel(f.id); setRenaming(false); }}>
                <FolderIcon /><span className="min-w-0 flex-1 truncate text-left">{f.name}</span><span className="n">{count(f.id)}</span>
              </button>
            ))}
            {naming ? (
              <form className="mt-1 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); create(); }}>
                <input autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => !name.trim() && setNaming(false)} placeholder="Folder name" maxLength={40} aria-label="New folder name" className="h-[34px] min-w-0 flex-1 rounded-[9px] border border-border px-2.5 text-[14px] outline-none focus:border-accent" />
                <button className="h-[34px] rounded-[9px] bg-text px-3 text-[13px] font-medium text-white disabled:opacity-40" disabled={!name.trim()}>Add</button>
              </form>
            ) : (
              <button className="side-item" onClick={() => setNaming(true)}><Plus size={16} /><span className="flex-1 text-left">New folder</span></button>
            )}
            <p className="mt-auto px-2.5 text-[12.5px] leading-[1.45] text-text-3">Your library is kept in this browser.</p>
          </aside>

          <main className="min-w-0 flex-1 px-4 pb-24 pt-6 md:px-8">
            {/* phone: folders as chips */}
            <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:hidden">
              <button onClick={() => setSel(null)} className={`chip ${sel === null ? "on" : ""}`}>All saved</button>
              {L.lib.folders.map((f) => <button key={f.id} onClick={() => setSel(f.id)} className={`chip ${sel === f.id ? "on" : ""}`}>{f.name}</button>)}
              <button onClick={() => { const n = window.prompt("Folder name"); if (n?.trim()) setSel(L.createFolder(n)); }} className="chip"><Plus size={15} />New folder</button>
            </div>

            <div className="mb-5 flex min-w-0 flex-wrap items-center gap-2.5">
              {folder && renaming ? (
                <form onSubmit={(e) => { e.preventDefault(); const v = (e.currentTarget.elements.namedItem("n") as HTMLInputElement).value; L.renameFolder(folder.id, v); setRenaming(false); }}>
                  <input name="n" autoFocus defaultValue={folder.name} maxLength={40} onBlur={(e) => { L.renameFolder(folder.id, e.target.value); setRenaming(false); }} aria-label="Folder name" className="disp h-10 rounded-lg border border-border px-2.5 text-[22px] font-medium outline-none focus:border-accent" />
                </form>
              ) : (
                <h1 className="disp min-w-0 truncate text-[26px] font-medium tracking-[-0.02em]">{folder ? folder.name : "All saved"}</h1>
              )}
              <span className="text-[14px] text-text-3">{items.length}</span>
              {folder && !renaming && (
                <div className="ml-auto flex gap-2">
                  <button className="lib-btn" onClick={() => setRenaming(true)}>Rename</button>
                  <button className="lib-btn !text-danger" onClick={() => { if (window.confirm(`Delete “${folder.name}”? Its components stay in All saved.`)) { L.deleteFolder(folder.id); setSel(null); } }}>Delete folder</button>
                </div>
              )}
            </div>

            {items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-6 py-14 text-center">
                <p className="text-[15.5px] text-text-2">{folder ? "Nothing in this folder yet. Hit Save on any component and pick this folder." : "Nothing saved yet. Hit Save on any component page to keep it here."}</p>
                <Link href="/components" className="gb mt-5 inline-flex">Browse components</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((i) => {
                  const e = bySlug(i.slug);
                  if (!e) return null;
                  return (
                    <div key={i.slug} className="relative">
                      <Tile entry={e} />
                      <div className="mt-2 flex items-center gap-2 px-1">
                        <label className="flex min-w-0 flex-1 items-center gap-1.5 text-[13px] text-text-3">
                          <FolderIcon size={14} />
                          <select value={i.folder ?? ""} onChange={(ev) => L.move(i.slug, ev.target.value || null)} aria-label={`Folder for ${e.name}`} className="min-w-0 flex-1 cursor-pointer truncate bg-transparent text-[13px] text-text-2 outline-none">
                            <option value="">No folder</option>
                            {L.lib.folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                          </select>
                        </label>
                        <button className="ib !h-7 !min-w-7 !px-1.5" onClick={() => L.remove(i.slug)} aria-label={`Remove ${e.name} from your library`} title="Remove"><Close size={15} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
