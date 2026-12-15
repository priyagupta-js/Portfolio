"use client";
// "Shipped work": sticky scroll storytelling.
// Desktop: chapters scroll on the left; a sticky "stage" on the right shows the
// animated scene of whichever chapter is in the middle of the screen.
// ≤1020px: the stage is hidden and each scene sits inside its own chapter.
import { useEffect, useRef, useState } from "react";
import { PROJECTS, WORK } from "@/data/projects";
import useMediaQuery from "@/hooks/useMediaQuery";
import Chapter from "./Chapter";
import { SCENES } from "./scenes";

export default function Showcase() {
  const [active, setActive] = useState(PROJECTS[0].id);
  const isMobile = useMediaQuery("(max-width: 1020px)");
  const chapterRefs = useRef({});

  // The chapter crossing the middle 10% of the screen becomes active.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.dataset.scene); }),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    Object.values(chapterRefs.current).forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const scene = (p, on) => {
    const Scene = SCENES[p.id];
    return <Scene key={p.id} on={on} playing={active === p.id} />;
  };
  const activeProject = PROJECTS.find((p) => p.id === active);

  return (
    <section className="block" id="work">
      <div className="wrap">
        <div className="sec-head rv">
          <h2>{WORK.heading}</h2>
          <p>{WORK.intro}</p>
        </div>

        <div className="showcase">
          <div className="chapters">
            {PROJECTS.map((p) => (
              <Chapter
                key={p.id}
                ref={(el) => { chapterRefs.current[p.id] = el; }}
                project={p}
                active={active === p.id}
                // On small screens every scene is visible inside its chapter.
                mini={isMobile ? scene(p, true) : null}
              />
            ))}
          </div>

          {/* Sticky stage (desktop only; CSS hides it ≤1020px) */}
          <div className="stage" aria-hidden="true">
            <div className="stage-bar">
              <strong>{activeProject.name}</strong>
              <div className="dots">
                {PROJECTS.map((p) => (
                  <button
                    key={p.id}
                    className={active === p.id ? "on" : undefined}
                    aria-label={`${WORK.showProjectLabel} ${p.name}`}
                    onClick={() => chapterRefs.current[p.id].scrollIntoView({ block: "center" })}
                  />
                ))}
              </div>
            </div>
            {!isMobile && PROJECTS.map((p) => scene(p, active === p.id))}
          </div>
        </div>
      </div>
    </section>
  );
}
