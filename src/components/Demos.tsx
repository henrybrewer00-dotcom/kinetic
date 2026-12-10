"use client";

import { useEffect, useRef, useState } from "react";

/* ---------- toggle tiles ---------- */

function Tile({ kind, title, off, on, badge, initial = false }: { kind: "dk" | "bl" | "sd"; title: string; off: string; on: string; badge?: string; initial?: boolean }) {
  const [isOn, setOn] = useState(initial);
  const icon =
    kind === "dk" ? (
      isOn ? (
        <svg width="18" height="18" viewBox="-3 -2 18 18" fill="currentColor" shapeRendering="crispEdges">
          <path d="M4 0h6v2h-6zM2 2h6v2h-6zM0 4h6v2h-6zM0 6h6v2h-6zM0 8h6v2h-6zM2 10h6v2h-6zM4 12h6v2h-6z" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="-2 -2 18 18" fill="currentColor" shapeRendering="crispEdges">
          <path d="M6 0h2v2h-2zM2 2h2v2h-2zM10 2h2v2h-2zM4 4h6v2h-6zM0 6h2v2h-2zM4 6h6v2h-6zM12 6h2v2h-2zM4 8h6v2h-6zM2 10h2v2h-2zM10 10h2v2h-2zM6 12h2v2h-2z" />
        </svg>
      )
    ) : kind === "bl" ? (
      <svg className="bell" width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M15.75 20C15.0345 21.3387 13.624 22.25 12 22.25C10.376 22.25 8.96548 21.3387 8.25 20H15.75ZM12 1.75C16.2802 1.75 19.75 5.21979 19.75 9.5V12.2559C19.75 12.8526 19.9872 13.4247 20.4092 13.8467L21.0127 14.4502C21.4849 14.9225 21.75 15.5635 21.75 16.2314C21.7498 17.6223 20.6223 18.7498 19.2314 18.75H4.76855C3.37767 18.7498 2.25017 17.6223 2.25 16.2314C2.25 15.5635 2.51512 14.9225 2.9873 14.4502L3.59082 13.8467L3.74023 13.6816C4.06829 13.2813 4.24999 12.778 4.25 12.2559V9.5C4.25 5.21979 7.71979 1.75 12 1.75Z" fill="currentColor" />
      </svg>
    ) : (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M10.9916 3.9756C11.6784 3.44801 12.4957 3.01957 13.367 3.38808C14.2302 3.75318 14.5076 4.63267 14.6274 5.49785C14.7502 6.38459 14.7502 7.60557 14.7502 9.12365V14.8794C14.7502 16.3975 14.7502 17.6185 14.6274 18.5052C14.5076 19.3704 14.2302 20.2499 13.367 20.615C12.4957 20.9835 11.6784 20.5551 10.9916 20.0275C10.2892 19.488 9.3966 18.5765 8.34667 17.5044C7.80717 16.9535 7.44921 16.6873 7.08663 16.5374C6.72221 16.3868 6.27914 16.3229 5.50619 16.3229C4.83768 16.3229 4.23963 16.3229 3.78679 16.2758C3.31184 16.2265 2.87088 16.1191 2.47421 15.8485C1.7184 15.3328 1.42917 14.5777 1.31957 13.8838C1.23785 13.3663 1.24723 12.7981 1.25479 12.3405V11.6626C1.24723 11.205 1.23785 10.6368 1.31957 10.1193C1.42917 9.42536 1.7184 8.67029 2.47421 8.15462C2.87088 7.88398 3.31184 7.77657 3.78679 7.72723C4.23963 7.68019 4.83768 7.68021 5.50619 7.68023C6.27914 7.68023 6.72221 7.61628 7.08663 7.46563C7.44922 7.31574 7.80717 7.04954 8.34663 6.49869C9.39659 5.42655 10.2892 4.51511 10.9916 3.9756Z" fill="currentColor" />
      </svg>
    );
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={title}
      onClick={() => setOn((v) => !v)}
      className={`tl ${kind} ${isOn ? "on" : ""}`}
    >
      <div className="relative self-start">
        <div className="sw">
          {kind !== "dk" && <div className="fill" />}
          <div className="kn">{icon}</div>
        </div>
        {badge && <span className="badge">{badge}</span>}
      </div>
      <div className="lbl">
        <b>{title}</b>
        <div className="st">
          <span className="s-off">{off}</span>
          <span className="s-on">{on}</span>
        </div>
      </div>
    </button>
  );
}

export function ToggleTiles() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      <Tile kind="dk" title="Dark mode" off="Off" on="On until 7:00 AM" />
      <Tile kind="bl" title="Notifications" off="Muted" on="Mentions & DMs" badge="3" initial />
      <Tile kind="sd" title="Sounds" off="Silent" on="On · 60%" />
    </div>
  );
}

/* ---------- odometer pricing ---------- */

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const Strip = ({ cls }: { cls: string }) => (
  <span className={`dg ${cls}`}>
    <span className="strip">{DIGITS.map((d) => <span key={d}>{d}</span>)}</span>
  </span>
);

export function OdometerPricing({ small = false }: { small?: boolean }) {
  const [yearly, setYearly] = useState(false);
  return (
    <div className={`pt ${yearly ? "y" : "m"} ${small ? "sm" : ""}`}>
      <div className="seg">
        <div className="seg-ind" />
        <button className="opt o-m" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
        <button className="opt o-y" aria-pressed={yearly} onClick={() => setYearly(true)}>
          Yearly <span className="save">−20%</span>
        </button>
      </div>
      <div className="price" aria-label={yearly ? "$24 per seat per month" : "$30 per seat per month"}>
        <span className="pcur">$</span>
        <Strip cls="t" />
        <Strip cls="o" />
        <span className="per"><span>per seat</span><span>/ month</span></span>
      </div>
      <div className="sub">
        <span className="s1">Billed monthly · cancel anytime</span>
        <span className="s2">$288 billed yearly · save $72</span>
      </div>
    </div>
  );
}

/* ---------- OTP ---------- */

const CODE = "482913";

export function OtpInput({ title = "Enter verification code", hint = "Try 482913, or anything else to see it shake", small = false }: { title?: string; hint?: string | null; small?: boolean }) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "bad" | "ok">("idle");
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const onChange = (raw: string) => {
    const v = raw.replace(/\D/g, "").slice(0, 6);
    setValue(v);
    setStatus("idle");
    if (v.length === 6) {
      timers.current.push(
        window.setTimeout(() => {
          if (v === CODE) {
            setStatus("ok");
            input.current?.blur();
          } else {
            setStatus("bad");
            timers.current.push(
              window.setTimeout(() => {
                setValue("");
                setStatus("idle");
                input.current?.focus();
              }, 900),
            );
          }
        }, 380),
      );
    }
  };

  const box = (i: number) => (
    <div key={i} className={`bx ${focused && i === Math.min(value.length, 5) && value.length < 6 ? "cur" : ""}`} style={{ "--i": i } as React.CSSProperties}>
      {value[i] ? <span key={value[i] + i}>{value[i]}</span> : null}
    </div>
  );

  return (
    <div className={`otp-w ${status === "bad" ? "st-bad" : ""} ${status === "ok" ? "st-ok" : ""} ${small ? "sm" : ""}`}>
      <div className="flex flex-col items-center gap-1.5 text-center">
        <div className="text-[18px] font-semibold tracking-[-0.02em]">{title}</div>
        {hint && <div className="text-[14px] text-text-2">{hint}</div>}
      </div>
      <div className={`otp ${status === "bad" ? "bad" : ""} ${status === "ok" ? "ok" : ""}`}>
        <input
          ref={input}
          aria-label="Verification code"
          autoComplete="one-time-code"
          inputMode="numeric"
          maxLength={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {[0, 1, 2].map(box)}
        <div className="gap" />
        {[3, 4, 5].map(box)}
      </div>
      <div className="otp-msg" aria-live="polite">
        <span className="m1 text-text-3">Resend code in 0:24</span>
        <span className="m2 text-danger">That code didn’t match. Try again.</span>
        <span className="m3 text-success">Verified</span>
      </div>
    </div>
  );
}
