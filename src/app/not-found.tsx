import Link from "next/link";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-white">
      <div className="sky relative" style={{ backgroundPosition: "center -40px" }}>
        <SiteNav />
        <div className="flex flex-col items-center px-6 pb-[140px] pt-16 text-center">
          <p className="text-[15px] text-white/80">404</p>
          <h1 className="disp mt-2 text-balance text-[38px] font-medium leading-[1.05] text-white md:text-[52px]">This page doesn’t exist</h1>
          <p className="mt-4 max-w-[520px] text-balance text-[17px] text-white/90">The link may be old or mistyped. Every component is still in the library.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            <Link href="/components" className="gb">Browse components</Link>
            <Link href="/" className="sb !bg-white">Home</Link>
          </div>
        </div>
        <div className="sky-fade" />
      </div>
      <div className="flex-1" />
      <SiteFooter />
    </div>
  );
}
