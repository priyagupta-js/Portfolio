// "Work with me": three service cards and the call-to-action strip.
import { Check, Send } from "lucide-react";
import { SERVICES } from "@/data/services";
import Icon from "@/components/ui/Icon";
import { IntentLink } from "@/components/ui/Buttons";

export default function Services() {
  return (
    <section className="block" id="services">
      <div className="wrap">
        <div className="sec-head rv">
          <h2>{SERVICES.heading}</h2>
          <p>{SERVICES.intro}</p>
        </div>
        <div className="svc-grid">
          {SERVICES.items.map((s) => (
            <div key={s.title} className="svc spot rv">
              <div className="ic"><Icon name={s.icon} /></div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul>
                {s.points.map((p) => <li key={p}><Check aria-hidden="true" />{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="svc-cta rv">
          <p>{SERVICES.cta}</p>
          <IntentLink intent="project" className="btn btn-primary"><Send aria-hidden="true" />{SERVICES.ctaButton}</IntentLink>
        </div>
      </div>
    </section>
  );
}
