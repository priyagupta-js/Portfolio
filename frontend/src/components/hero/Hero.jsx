// Hero section: status pill, animated headline, intro, buttons, meta line,
// the chat (right column) and the audience switch underneath.
import { Mail, Rocket } from "lucide-react";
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
            <a href="#work" className="btn btn-primary"><Rocket aria-hidden="true" />See what I&apos;ve shipped</a>
            <a href="#contact" className="btn btn-ghost"><Mail aria-hidden="true" />Get in touch</a>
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
