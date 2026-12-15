// Footer: copyright and social links.
import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import { FOOTER, SITE } from "@/data/site";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <span>{FOOTER.copyright} {SITE.name}</span>
          <div className="socials">
            <a className="icon-btn" href={SITE.github} target="_blank" rel="noopener" aria-label={FOOTER.githubLabel}><Github aria-hidden="true" /></a>
            <a className="icon-btn" href={SITE.linkedin} target="_blank" rel="noopener" aria-label={FOOTER.linkedinLabel}><Linkedin aria-hidden="true" /></a>
            <a className="icon-btn" href={`mailto:${SITE.email}`} aria-label={FOOTER.emailLabel}><Mail aria-hidden="true" /></a>
            <a className="icon-btn" href="#top" aria-label={FOOTER.topLabel}><ArrowUp aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
