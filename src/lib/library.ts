"use client";

import { useCallback, useEffect, useState } from "react";
import { bySlug } from "@/lib/catalog";

export type Folder = { id: string; name: string };
export type Item = { slug: string; folder: string | null; at: number };
export type Lib = { folders: Folder[]; items: Item[] };

const KEY = "kinetic:library";
const EMPTY: Lib = { folders: [], items: [] };
const EVT = "kinetic:library";

function read(): Lib {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (!raw) return EMPTY;
    return { folders: Array.isArray(raw.folders) ? raw.folders : [], items: Array.isArray(raw.items) ? raw.items : [] };
  } catch {
    return EMPTY;
  }
}

/** Saved components and folders. No account: everything is stored on this computer, in this browser. */
export function useLibrary() {
  const [lib, setLib] = useState<Lib>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setLib(read());
    load();
    setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) load(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVT, load);
    return () => { window.removeEventListener("storage", onStorage); window.removeEventListener(EVT, load); };
  }, []);

  const write = useCallback((fn: (l: Lib) => Lib) => {
    const next = fn(read());
    next.items = next.items.filter((i) => bySlug(i.slug));
    localStorage.setItem(KEY, JSON.stringify(next));
    setLib(next);
    window.dispatchEvent(new Event(EVT));
  }, []);

  const itemOf = (slug: string) => lib.items.find((i) => i.slug === slug);

  return {
    lib,
    ready,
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
