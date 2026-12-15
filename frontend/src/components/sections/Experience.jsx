"use client";
// Experience timeline. The coloured line grows and dots light up as you scroll.
import { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { EXPERIENCE } from "@/data/experience";
import { ResumeLink } from "@/components/ui/Buttons";
import useScrollFrame from "@/hooks/useScrollFrame";

export default function Experience() {
  const listRef = useRef(null);
  const [lit, setLit] = useState([]); // which items are lit (boolean per item)

  useScrollFrame(() => {
    const vh = window.innerHeight, list = listRef.current, r = list.getBoundingClientRect();
    const tp = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
    list.style.setProperty("--tp", tp.toFixed(3));
    const next = [...list.children].map((li) => li.getBoundingClientRect().top < vh * 0.6);
    setLit((prev) => (prev.join() === next.join() ? prev : next));
  });

  return (
    <section className="block" id="experience">
      <div className="wrap exp">
        <div className="exp-aside rv">
          <div className="sec-head" style={{ margin: 0 }}><h2>{EXPERIENCE.heading}</h2></div>
          <p>{EXPERIENCE.intro}</p>
          <ResumeLink className="btn btn-ghost" icon="Download" style={{ marginTop: 24 }}>{EXPERIENCE.resumeButton}</ResumeLink>
        </div>
        <ol className="timeline" ref={listRef}>
          {EXPERIENCE.items.map((item, i) => (
            <li key={item.when + item.title} className={[item.type, lit[i] && "lit"].filter(Boolean).join(" ") || undefined}>
              <span className="when">
                {item.when}
                {item.type === "edu" && <> <em>{EXPERIENCE.educationLabel}</em></>}
              </span>
              <h3>{item.title}</h3>
              <span className="org">{item.org}</span>
              {item.place && <span className="place"><MapPin aria-hidden="true" />{item.place}</span>}
              {item.text && <p>{item.text}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
