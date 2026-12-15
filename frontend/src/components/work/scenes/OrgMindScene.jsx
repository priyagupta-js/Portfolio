"use client";
// orgMind demo: types a question, checks each document against the user's
// permissions (spinner → Used / Withheld), then types the answer. Loops while
// the chapter is active. With "reduced motion" it shows the finished state.
import { useEffect, useState } from "react";
import { Check, FileLock2, FileText, Lock, UserRound } from "lucide-react";
import { ORGMIND_DEMO as DEMO } from "@/data/projects";
import { REDUCED_MOTION } from "@/hooks/useMediaQuery";
import { wait } from "@/lib/wait";

const EMPTY = { q: "", a: "", qCaret: false, aCaret: false, docs: DEMO.docs.map(() => "idle") };
const DONE = { q: DEMO.question, a: DEMO.answer, qCaret: false, aCaret: false, docs: DEMO.docs.map((d) => d.result) };

export default function OrgMindScene({ on, playing }) {
  const [s, setS] = useState(EMPTY);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia(REDUCED_MOTION).matches) { setS(DONE); return; }

    let cancelled = false; // set when the chapter stops being active
    const set = (patch) => !cancelled && setS((prev) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
    const setDoc = (i, status) => set((prev) => ({ docs: prev.docs.map((d, k) => (k === i ? status : d)) }));

    (async () => {
      while (!cancelled) {
        set({ ...EMPTY, qCaret: true });
        for (const ch of DEMO.question) { if (cancelled) return; set((p) => ({ q: p.q + ch })); await wait(32); }
        set({ qCaret: false }); await wait(300);

        for (let i = 0; i < DEMO.docs.length; i++) {
          if (cancelled) return;
          setDoc(i, "checking"); await wait(650);
          setDoc(i, DEMO.docs[i].result); await wait(200);
        }

        set({ aCaret: true });
        for (const w of DEMO.answer.split(" ")) { if (cancelled) return; set((p) => ({ a: p.a ? `${p.a} ${w}` : w })); await wait(55); }
        set({ aCaret: false }); await wait(3200);
      }
    })();
    return () => { cancelled = true; };
  }, [playing]);

  return (
    <div className={`scene${on ? " on" : ""}`}>
      <div className="demo">
        <div className="demo-who">
          <span className="av"><UserRound aria-hidden="true" /></span>
          <div><strong>{DEMO.user}</strong><small>{DEMO.role}</small></div>
        </div>
        <div className={`demo-q${s.qCaret ? " caret" : ""}`}>{s.q}</div>
        <div className="docs">
          {DEMO.docs.map((d, i) => <Doc key={d.name} name={d.name} locked={d.result === "no"} status={s.docs[i]} />)}
        </div>
        <div className={`demo-a${s.aCaret ? " caret" : ""}`}>{s.a}</div>
      </div>
    </div>
  );
}

// status: idle | checking | ok | no
function Doc({ name, locked, status }) {
  const DocIcon = locked ? FileLock2 : FileText;
  const cls = status === "idle" ? "doc" : status === "checking" ? "doc seen" : `doc seen ${status}`;
  return (
    <div className={cls}>
      <DocIcon aria-hidden="true" />
      <span className="nm">{name}</span>
      <span className="st">
        {status === "checking" && <><span className="spin" />{DEMO.status.checking}</>}
        {status === "ok" && <><Check aria-hidden="true" />{DEMO.status.ok}</>}
        {status === "no" && <><Lock aria-hidden="true" />{DEMO.status.no}</>}
      </span>
    </div>
  );
}
