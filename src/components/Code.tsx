import { Fragment } from "react";

/** Tiny highlighter: quoted strings, comments and prompts get the design's code colours. */
export function Code({ src, className = "", ...rest }: { src: string; className?: string } & React.HTMLAttributes<HTMLPreElement>) {
  const parts = src.split(/("[^"\n]*"|(?<![:\w])\/\/[^\n]*|#[^\n]*|✓[^\n]*|^\$|(?<=\n)\$)/);
  return (
    <pre className={`code ${className}`} {...rest}>
      {parts.map((p, i) => {
        if (!p) return null;
        if (p.startsWith('"')) return <span key={i} className="s">{p}</span>;
        if (p.startsWith("//") || p.startsWith("#") || p.startsWith("✓") || p === "$") return <span key={i} className="p">{p}</span>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </pre>
  );
}
