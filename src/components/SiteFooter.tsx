import { LINKS } from "@/lib/links";

export function SiteFooter({ className = "" }: { className?: string }) {
  const a = "text-text-2 no-underline hover:text-text";
  return (
    <footer className={`flex min-h-[72px] flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-6 py-3 text-[14px] text-text-3 md:px-16 ${className}`}>
      <span className="disp text-[15px] font-semibold text-text">kinetic</span>
      <span>MIT licensed. Built in the open.</span>
      <span className="ml-auto flex gap-6">
        <a className={a} href={LINKS.github} target="_blank" rel="noreferrer" title="Kinetic on GitHub">GitHub</a>
        <a className={a} href={LINKS.discord} target="_blank" rel="noreferrer" title="Join the Discord">Discord</a>
        <a className={a} href={LINKS.x} target="_blank" rel="noreferrer" title="Kinetic on X">X</a>
      </span>
    </footer>
  );
}
