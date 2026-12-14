"use client";
import { useEffect, useState } from "react";

/** True while the CSS media query matches. False during the static build. */
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** The visitor asked the OS for less motion: animations jump to their end state. */
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
