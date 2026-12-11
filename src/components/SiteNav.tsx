"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Github, Logo } from "./Icons";
import { useSession } from "./SessionProvider";
import { LINKS } from "@/lib/links";

const NAV = [
  { href: "/components", label: "Components" },
  { href: "/mcp", label: "MCP" },
  { href: "/docs", label: "Docs" },
  { href: "/changelog", label: "Changelog" },
];

/** White-on-sky top navigation shared by the landing, MCP, docs and changelog pages. */
export function SiteNav({ minimal = false, className = "" }: { minimal?: boolean; className?: string }) {
  const path = usePathname();
  const { user } = useSession();
  const [menu, setMenu] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); menuBtn.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);
  return (
    <nav className={`relative flex h-[72px] items-center gap-1 px-4 text-white sm:gap-2 md:px-10 ${className}`}>
      <Link href="/" className="mr-2 flex items-center gap-[9px] text-white no-underline md:mr-5" aria-label="kinetic home">
        <span className="grid size-[30px] place-items-center rounded-[8px] bg-[#1d4ed8] text-white"><Logo size={20} /></span>
        <span className="disp text-[18px] font-semibold leading-none">kinetic</span>
      </Link>
      <div className="hidden items-center gap-1 md:flex">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`nl ${path === n.href ? "on" : ""}`}>
            {n.label}
          </Link>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <a className="nl hidden items-center gap-[7px] sm:flex" href={LINKS.github} target="_blank" rel="noreferrer" title="Star Kinetic on GitHub">
          <Github size={18} />
          <span>GitHub</span>
        </a>
        {!minimal &&
          (user ? (
            <Link href="/components" className="gb white">
              Open library
            </Link>
          ) : (
            <>
              <Link href="/signin" className="nl hidden sm:block">
                Sign in
              </Link>
              <Link href="/components" className="gb white">
                Get started
              </Link>
            </>
          ))}
        <button
          ref={menuBtn}
          className="nl flex h-[38px] w-[38px] items-center justify-center !p-0 md:hidden"
          aria-label={menu ? "Close menu" : "Menu"}
          aria-expanded={menu}
          aria-controls="site-menu"
          onClick={() => setMenu((m) => !m)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {menu ? <path d="M5 5l10 10M15 5L5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </div>
      {menu && (
        <div id="site-menu" className="mnav absolute inset-x-3 top-[calc(100%-4px)] z-50 flex flex-col rounded-2xl bg-white p-2 text-text shadow-[0_1px_2px_rgba(10,40,90,.1),0_14px_32px_-12px_rgba(10,40,90,.35)] md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`mnav-i ${path === n.href ? "on" : ""}`} aria-current={path === n.href ? "page" : undefined}>{n.label}</Link>
          ))}
          <a className="mnav-i" href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a>
          {!user && <Link href="/signin" className="mnav-i">Sign in</Link>}
        </div>
      )}
    </nav>
  );
}
