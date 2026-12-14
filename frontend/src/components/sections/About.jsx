// About: photo + story + quick facts.
import { ABOUT } from "@/data/about";
import { SITE } from "@/data/site";
import Icon from "@/components/ui/Icon";

// Turns "**text**" into <strong>text</strong> (used for the highlighted phrase).
function withBold(text) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

export default function About() {
  return (
    <section className="block" id="about">
      <div className="wrap about">
        <div className="photo rv">
          {/* Plain <img>: the site is a static export, and next/image would not
              add the /Portfolio base path to this public file. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SITE.photoUrl} alt={`Photo of ${SITE.name}`} width={800} height={1000} />
        </div>
        <div className="about-text rv">
          <h2>{ABOUT.heading}</h2>
          {ABOUT.paragraphs.map((p, i) => <p key={i}>{withBold(p)}</p>)}
          <div className="facts">
            {ABOUT.facts.map((f) => <span key={f.text}><Icon name={f.icon} />{f.text}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
