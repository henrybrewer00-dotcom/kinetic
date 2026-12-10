"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Close, Github, Google, Heart, Logo, Mail, Tick } from "./Icons";

const ERRORS: Record<string, string> = {
  config: "Sign-in isn’t configured on this deployment yet.",
  state: "That sign-in attempt expired. Please try again.",
  token: "The provider didn’t accept the sign-in. Please try again.",
  profile: "We couldn’t read your profile. Please try again.",
  provider: "Unknown sign-in provider.",
};

export function AuthScreen({ mode }: { mode: "signup" | "signin" }) {
  const signin = mode === "signin";
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("error");
    if (e) setError(ERRORS[e] ?? "Something went wrong. Please try again.");
  }, []);

  useEffect(() => {
    if (!terms) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTerms(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terms]);

  const switchLink = "font-medium text-accent no-underline";

  return (
    <div className="relative flex min-h-svh flex-col items-center overflow-hidden text-text" style={{ background: "#8db8ea var(--sky-img) center top / max(100%, 1440px) auto no-repeat" }}>
      <nav className="relative z-[1] flex h-[72px] w-full shrink-0 items-center justify-between px-6 text-white md:px-10">
        <Link href="/" className="flex items-center gap-[9px] text-white no-underline"><Logo size={24} /><span className="disp text-[18px] font-semibold leading-none">kinetic</span></Link>
        <Link href="/" className="flex items-center gap-1.5 text-[14px] text-white/90 no-underline"><ArrowLeft />Back to site</Link>
      </nav>

      <div className="relative z-[1] flex w-full flex-1 items-center justify-center px-4 pb-16 pt-4">
        {/* floating product cards, desktop only */}
        <div className="fl hidden w-[260px] -rotate-[5deg] p-4 xl:block" style={{ left: "8%", top: "12%" }}>
          <div className="flex items-center justify-between"><span className="text-[14px] font-medium">Hold to confirm</span><span className="text-danger"><Heart size={18} filled /></span></div>
          <div className="relative mt-3.5 flex h-10 items-center justify-center overflow-hidden rounded-xl bg-[#1a1a1a] text-[13px] font-medium text-white"><span className="absolute inset-y-0 left-0 w-[58%] bg-danger" /><span className="relative">Keep holding…</span></div>
          <div className="mt-2.5 text-[12px] text-text-3">Buttons · 2,184 stars</div>
        </div>
        <div className="fl hidden w-[280px] rotate-[4deg] px-4 py-3.5 xl:block" style={{ right: "8%", top: "10%" }}>
          <div className="flex items-center gap-2 text-[13px] text-text-2"><span className="text-accent"><Tick size={18} /></span>Copied for Claude Code</div>
          <div className="mono mt-2.5 rounded-xl bg-surface-2 p-3 text-[12.5px] leading-[1.6]">Use the kinetic MCP to add <span className="text-accent">otp-input</span> to verify-email.tsx</div>
        </div>
        <div className="fl hidden w-[220px] -rotate-3 items-center gap-3 px-4 py-3.5 xl:flex" style={{ right: "9%", bottom: "14%" }}>
          <div className="flex">
            {["w31", "m44", "w58"].map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p} alt="" src={`https://usefolio.sh/api/portrait/${p}`} className={`h-7 w-7 rounded-full border-2 border-white ${i ? "-ml-[9px]" : ""}`} />
            ))}
          </div>
          <div className="text-[13px] leading-[1.35]"><b className="font-medium">Maya, Jon, Priya</b><div className="text-text-3">joined Acme</div></div>
        </div>
        <div className="fl hidden w-[200px] rotate-3 items-center justify-between p-4 xl:flex" style={{ left: "12%", bottom: "14%" }}>
          <div className="text-[14px] font-medium">Notifications<div className="mt-0.5 text-[12px] font-normal text-text-3">Mentions &amp; DMs</div></div>
          <div className="relative h-[30px] w-[52px] flex-none rounded-[15px] bg-accent"><span className="absolute right-[3px] top-[3px] h-6 w-6 rounded-full bg-white shadow" /></div>
        </div>

        <div className="relative flex w-full max-w-[440px] flex-col rounded-[32px] bg-white p-6 shadow-[0_1px_2px_rgba(10,40,90,.08),0_12px_32px_-12px_rgba(10,40,90,.2)] sm:p-10">
          <h1 className="disp text-balance text-[30px] font-medium leading-[1.15] tracking-[-0.025em]">{signin ? "Welcome back" : "Get the whole library, free"}</h1>
          <p className="mt-2.5 text-[15px] leading-[1.5] text-text-2">
            {signin ? "Sign in to pick up your stars, favourites and agent setup where you left them." : "Star what you like, save favourites and copy any component straight into your agent."}
          </p>
          {error && <p role="alert" className="mt-4 rounded-xl bg-danger-soft px-3 py-2 text-[13px] text-danger">{error}</p>}
          <div className="mt-7 flex flex-col gap-2.5">
            <a className="ab k" href="/api/auth/github"><Github size={20} />Continue with GitHub</a>
            <a className="ab g" href="/api/auth/google"><Google />Continue with Google</a>
          </div>
          <div className="my-[22px] flex items-center gap-3.5 text-[13px] text-text-3"><span className="h-px flex-1 bg-border" />or use email<span className="h-px flex-1 bg-border" /></div>
          {sent ? (
            <div className="flex items-start gap-3 rounded-2xl bg-[#f7f7f7] p-4">
              <Mail size={20} className="mt-px flex-none" />
              <div className="min-w-0 text-[14px] leading-[1.45]">
                <div className="font-medium">Check your inbox</div>
                <div className="mt-0.5 text-text-2">We sent a link to <span className="break-all text-text">{email || "your email"}</span>. It signs you in and expires in 15 minutes.</div>
                <button className="mt-2 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-accent" onClick={() => setSent(false)}>Use a different email</button>
              </div>
            </div>
          ) : (
            // TODO: send a real magic link; for now this only shows the confirmation state.
            <form className="flex flex-col gap-2.5" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <input className="in" type="email" required placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
              <button className="ab s" type="submit">{signin ? "Email me a sign-in link" : "Send me a magic link"}</button>
            </form>
          )}
          <p className="mt-[22px] text-center text-[14px] text-text-2">
            {signin ? <>New to Kinetic? <Link href="/signup" className={switchLink}>Create an account</Link></> : <>Already have an account? <Link href="/signin" className={switchLink}>Sign in</Link></>}
          </p>
          <p className="mt-3.5 text-center text-[13px] leading-[1.5] text-text-3">
            We never post to GitHub or read your repos.<br />By continuing you agree to the <button className="cursor-pointer border-0 bg-transparent p-0 text-[13px] text-text-2 underline" onClick={() => setTerms(true)}>terms</button>.
          </p>
        </div>
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-center" style={{ pointerEvents: terms ? "auto" : "none" }}>
        <div className="tm-s" style={{ opacity: terms ? 1 : 0 }} onClick={() => setTerms(false)} />
        <div className="tm-c" role="dialog" aria-label="Terms" aria-hidden={!terms} style={{ opacity: terms ? 1 : 0, transform: terms ? "none" : "translateY(12px) scale(.98)" }}>
          <div className="flex items-start justify-between py-7 pl-8 pr-6 pb-2">
            <div>
              <div className="disp text-[22px] font-medium leading-[1.2]">Terms</div>
              <div className="mt-1 text-[13px] text-text-3">Updated June 2, 2025</div>
            </div>
            <button className="round-x" aria-label="Close" onClick={() => setTerms(false)}><Close /></button>
          </div>
          <div className="tm-b">
            <h3>The components are yours</h3><p>Every component is MIT licensed. Use it in personal and commercial work, change it and ship it. Keeping the licence notice in the file is all we ask.</p>
            <h3>Your account</h3><p>An account only stores your stars, favourites and agent setup. We get your name, email and photo from GitHub or Google and nothing else. We never post on your behalf or read your repositories.</p>
            <h3>The MCP server</h3><p>The server runs on your machine. It reads your Tailwind config and path aliases to place files, and sends nothing about your code to us.</p>
            <h3>Deleting your data</h3><p>Delete your account from settings at any time and everything tied to it goes within 30 days.</p>
            <h3>No warranty</h3><p>Kinetic is provided as is. Test components in your own app before you rely on them.</p>
          </div>
          <div className="flex justify-end py-4 pl-8 pr-6 pb-6"><button className="ab k !h-11 !w-auto px-5" onClick={() => setTerms(false)}>Got it</button></div>
        </div>
      </div>
    </div>
  );
}
