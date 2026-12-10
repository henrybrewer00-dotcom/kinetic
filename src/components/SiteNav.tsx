"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Github, Logo } from "./Icons";
import { useSession } from "./SessionProvider";
import { LINKS } from "@/lib/links";
import { formatStars, useStars } from "./useStars";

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
  const stars = useStars();
  return (
    <nav className={`flex h-[72px] items-center gap-1 px-4 text-white sm:gap-2 md:px-10 ${className}`}>
      <Link href="/" className="mr-2 flex items-center gap-[9px] text-white no-underline md:mr-5" aria-label="kinetic home">
        <Logo size={24} />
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
        <a className="nl flex items-center gap-[7px]" href={LINKS.github} target="_blank" rel="noreferrer" title="Star Kinetic on GitHub">
          <Github size={18} />
          <span className="tabular-nums">{stars ? formatStars(stars) : "Star"}</span>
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
      </div>
    </nav>
  );
}
