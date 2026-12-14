"use client";
// "From problem to production": the line fills and each step lights up as the
// section scrolls through the screen (vertical on tablets/phones).
import { useRef, useState } from "react";
import { PROCESS } from "@/data/process";
import Icon from "@/components/ui/Icon";
import useScrollFrame from "@/hooks/useScrollFrame";

export default function Process() {
  const pipeRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const last = PROCESS.steps.length - 1;

  useScrollFrame(() => {
    const vh = window.innerHeight, r = pipeRef.current.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height + vh * 0.25)));
    pipeRef.current.style.setProperty("--p", p.toFixed(3));
    setProgress(p);
  });

  return (
    <section className="block" id="how">
      <div className="wrap">
        <div className="sec-head rv">
          <h2>{PROCESS.heading}</h2>
          <p>{PROCESS.intro}</p>
        </div>
        <div className="pipe" ref={pipeRef}>
          <div className="pipe-track">
            <div className="pipe-line"><i /></div>
            {PROCESS.steps.map((s, i) => {
              const on = progress >= i / last - 0.001 && progress > 0.02;
              return (
                <div key={s.title} className={`stage-step${on ? " on" : ""}`}>
                  <div className="dot"><Icon name={s.icon} /></div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <small>{s.example}</small>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
