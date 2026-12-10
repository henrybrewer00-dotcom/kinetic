import Link from "next/link";
import { LINKS } from "@/lib/links";

export function SiteFooter({ className = "" }: { className?: string }) {
  const a = "text-text-2 no-underline hover:text-text";
  return (
    <footer className={`flex min-h-[72px] flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-6 py-3 text-[14px] text-text-3 md:px-16 ${className}`}>
      <span className="disp text-[15px] font-semibold text-text">kinetic</span>
      <span>MIT licensed. Built in the open.</span>
      <span className="ml-auto flex gap-6">
        <Link className={a} href="/docs">Docs</Link>
        <Link className={a} href="/changelog">Changelog</Link>
        <a className={a} href={LINKS.github} target="_blank" rel="noreferrer" title="Kinetic on GitHub">GitHub</a>
      </span>
    </footer>
  );
}
