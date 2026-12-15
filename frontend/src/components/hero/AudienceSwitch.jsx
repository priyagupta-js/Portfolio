"use client";
// "What brings you here" card: two tabs that swap the heading, text and buttons.
import { useState } from "react";
import { AUDIENCES, AUDIENCE_SWITCH } from "@/data/hero";
import Icon from "@/components/ui/Icon";
import { CtaButton } from "@/components/ui/Buttons";

export default function AudienceSwitch() {
  const [active, setActive] = useState(AUDIENCE_SWITCH.default);
  const aud = AUDIENCES[active];

  return (
    <div className="wrap audience">
      <div className="audience-card">
        <div className="seg" role="tablist" aria-label={AUDIENCE_SWITCH.ariaLabel}>
          {Object.entries(AUDIENCES).map(([key, a]) => (
            <button key={key} role="tab" aria-selected={active === key} onClick={() => setActive(key)}>
              <Icon name={a.tabIcon} />{a.tab}
            </button>
          ))}
        </div>
        <div className="aud-text">
          {/* key={active} replays the fade-in animation on every switch */}
          <div data-panel key={active}>
            <h3>{aud.heading}</h3>
            <p>{aud.text}</p>
          </div>
        </div>
        <div className="aud-cta">
          {aud.ctas.map((cta) => <CtaButton key={cta.label} cta={cta} />)}
        </div>
      </div>
    </div>
  );
}
