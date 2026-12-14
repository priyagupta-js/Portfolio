"use client";
import { useEffect, useRef } from "react";

/**
 * Runs `onFrame` on scroll and resize, at most once per animation frame, and
 * once on mount. Used by the scroll-driven effects (progress bar, pipeline,
 * timeline), exactly like the prototype's single throttled onScroll handler.
 */
export default function useScrollFrame(onFrame) {
  const cb = useRef(onFrame);
  cb.current = onFrame;

  useEffect(() => {
    let ticking = false;
    const run = () => cb.current();
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { run(); ticking = false; });
    };
    run();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", run);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", run);
    };
  }, []);
}
