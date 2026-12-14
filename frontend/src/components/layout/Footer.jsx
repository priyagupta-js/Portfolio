// Footer: copyright and social links.
import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import { SITE } from "@/data/site";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <span>© 2026 {SITE.name}</span>
          <div className="socials">
            <a className="icon-btn" href={SITE.github} target="_blank" rel="noopener" aria-label="GitHub"><Github aria-hidden="true" /></a>
            <a className="icon-btn" href={SITE.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn"><Linkedin aria-hidden="true" /></a>
            <a className="icon-btn" href={`mailto:${SITE.email}`} aria-label="Email"><Mail aria-hidden="true" /></a>
            <a className="icon-btn" href="#top" aria-label="Back to top"><ArrowUp aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
