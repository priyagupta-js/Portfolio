"use client";
// OCEAN Training demo: cycles through the course category filters every 1.8s.
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { OCEAN_DEMO as DEMO } from "@/data/projects";
import { REDUCED_MOTION } from "@/hooks/useMediaQuery";

export default function OceanScene({ on, playing }) {
  const [filter, setFilter] = useState(null); // null = nothing selected yet (all shown)
  const [round, setRound] = useState(0); // bumps on each change so visible cards replay their pop-in

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia(REDUCED_MOTION).matches) { setFilter("all"); return; }
    const order = DEMO.filters.map((f) => f.id);
    let i = 0;
    const step = () => { setFilter(order[i++ % order.length]); setRound((r) => r + 1); };
    step();
    const id = setInterval(step, 1800);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div className={`scene${on ? " on" : ""}`}>
      <div className="browser">
        <div className="b-bar"><i /><i /><i /><span><Lock aria-hidden="true" />ocean.orbitiss.com</span></div>
        <div className="b-view">
          <div className="oc">
            <div className="oc-chips">
              {DEMO.filters.map((f) => <span key={f.id} className={filter === f.id ? "on" : undefined}>{f.label}</span>)}
            </div>
            <div className="oc-grid">
              {DEMO.courses.map((c) => {
                const shown = !filter || filter === "all" || filter === c.cat;
                return (
                  <div key={`${c.title}-${shown ? round : "out"}`} className={`oc-card${shown ? "" : " out"}`}>
                    <div className="th" style={{ background: c.gradient }} />
                    <div>{c.title}<small>{c.format}</small></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
