// Hero section: status pill, animated headline, intro, buttons, meta line,
// the chat (right column) and the audience switch underneath.
import { HERO } from "@/data/hero";
import Icon from "@/components/ui/Icon";
import HeroTitle from "./HeroTitle";
import AudienceSwitch from "./AudienceSwitch";
import ChatWidget from "@/components/chat/ChatWidget";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div>
          <span className="status"><span className="pulse" />{HERO.status}</span>
          <HeroTitle plain={HERO.title.plain} highlight={HERO.title.highlight} />
          <p className="hero-lede">{HERO.lede}</p>
          <div className="hero-cta">
            {HERO.ctas.map((c) => (
              <a key={c.label} href={c.href} className={`btn btn-${c.variant}`}><Icon name={c.icon} />{c.label}</a>
            ))}
          </div>
          <div className="hero-meta">
            {HERO.meta.map((m) => (
              <span key={m.text}><Icon name={m.icon} />{m.text}</span>
            ))}
          </div>
        </div>

        <ChatWidget />
      </div>

      <AudienceSwitch />
    </section>
  );
}
