"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/components/SessionProvider";
import { bySlug } from "@/lib/catalog";

export type Folder = { id: string; name: string };
export type Item = { slug: string; folder: string | null; at: number };
export type Lib = { folders: Folder[]; items: Item[] };

const EMPTY: Lib = { folders: [], items: [] };
const EVT = "kinetic:library";

function read(key: string): Lib {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "null");
    if (!raw) return EMPTY;
    // older saves were a plain list of slugs
    if (Array.isArray(raw)) return { folders: [], items: raw.filter((s) => typeof s === "string").map((slug, i) => ({ slug, folder: null, at: i })) };
    return { folders: Array.isArray(raw.folders) ? raw.folders : [], items: Array.isArray(raw.items) ? raw.items : [] };
  } catch {
    return EMPTY;
  }
}

/** The signed-in user's saved components and folders. Stored in this browser. */
export function useLibrary() {
  const { user, ready } = useSession();
  const key = user ? `kinetic:saved:${user.provider}:${user.email ?? user.name}` : null;
  const [lib, setLib] = useState<Lib>(EMPTY);

  useEffect(() => {
    if (!key) { setLib(EMPTY); return; }
    const load = () => setLib(read(key));
    load();
    const onStorage = (e: StorageEvent) => { if (e.key === key) load(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVT, load);
    return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(EVT, load); };
  }, [key]);

  const write = useCallback((fn: (l: Lib) => Lib) => {
    if (!key) return;
    const next = fn(read(key));
    next.items = next.items.filter((i) => bySlug(i.slug));
    localStorage.setItem(key, JSON.stringify(next));
    setLib(next);
    window.dispatchEvent(new Event(EVT));
  }, [key]);

  const itemOf = (slug: string) => lib.items.find((i) => i.slug === slug);

  return {
    lib,
    ready,
    signedIn: !!user,
    isSaved: (slug: string) => !!itemOf(slug),
    folderOf: (slug: string) => itemOf(slug)?.folder ?? null,
    save: (slug: string, folder: string | null = null) =>
      write((l) => ({ ...l, items: [...l.items.filter((i) => i.slug !== slug), { slug, folder, at: Date.now() }] })),
    remove: (slug: string) => write((l) => ({ ...l, items: l.items.filter((i) => i.slug !== slug) })),
    move: (slug: string, folder: string | null) =>
      write((l) => ({ ...l, items: l.items.map((i) => (i.slug === slug ? { ...i, folder } : i)) })),
    createFolder: (name: string) => {
      const id = Math.random().toString(36).slice(2, 9);
      write((l) => ({ ...l, folders: [...l.folders, { id, name: name.trim().slice(0, 40) || "Untitled" }] }));
      return id;
    },
    renameFolder: (id: string, name: string) =>
      write((l) => ({ ...l, folders: l.folders.map((f) => (f.id === id ? { ...f, name: name.trim().slice(0, 40) || f.name } : f)) })),
    deleteFolder: (id: string) =>
      write((l) => ({ folders: l.folders.filter((f) => f.id !== id), items: l.items.map((i) => (i.folder === id ? { ...i, folder: null } : i)) })),
  };
}
