"use client";

import { useEffect, useState } from "react";
import { REPO } from "@/lib/links";

let cached: number | null = null;

/** Live GitHub star count for the repo. Null until it loads or if the API is unavailable. */
export function useStars() {
  const [stars, setStars] = useState<number | null>(cached);
  useEffect(() => {
    if (cached !== null) return;
    fetch(`https://api.github.com/repos/${REPO}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.stargazers_count === "number") {
          cached = d.stargazers_count;
          setStars(cached);
        }
      })
      .catch(() => {});
  }, []);
  return stars;
}

export const formatStars = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));
