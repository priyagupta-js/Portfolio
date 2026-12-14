"use client";
// Page-wide effects that apply to many sections at once (same as the prototype):
//  1. Scroll reveal: any element with class "rv" fades up once when it scrolls
//     into view. Cards inside .svc-grid / .skills are staggered by 80ms.
//  2. Cursor spotlight: elements with class "spot" get a soft glow that follows
//     the mouse (CSS reads --mx / --my).
// Renders nothing.
import { useEffect } from "react";

export default function PageEffects() {
  useEffect(() => {
    // 1. Scroll reveal
    const reveal = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); }
      }),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".rv").forEach((el) => {
      const parent = el.parentElement;
      const staggered = parent.classList.contains("svc-grid") || parent.classList.contains("skills");
      el.style.transitionDelay = staggered ? `${[...parent.children].indexOf(el) * 80}ms` : "0ms";
      reveal.observe(el);
    });

    // 2. Cursor spotlight
    const spots = [...document.querySelectorAll(".spot")];
    const onMove = (e) => {
      const el = e.currentTarget, r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    spots.forEach((el) => el.addEventListener("pointermove", onMove));

    return () => {
      reveal.disconnect();
      spots.forEach((el) => el.removeEventListener("pointermove", onMove));
    };
  }, []);

  return null;
}
