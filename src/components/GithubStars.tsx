"use client";

import { formatStars, useStars } from "./useStars";

export function GithubStars({ className = "" }: { className?: string }) {
  const stars = useStars();
  if (!stars) return null;
  return <span className={className}>{formatStars(stars)}</span>;
}
