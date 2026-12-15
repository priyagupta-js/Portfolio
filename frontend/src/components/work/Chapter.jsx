// One project in "Shipped work": tags, name, Problem / Built / Shipped rows,
// tech logos and links. `mini` is the scene shown inside it on small screens.
import { forwardRef } from "react";
import { CircleAlert, Hammer, Rocket } from "lucide-react";
import SimpleIcon from "@/components/ui/SimpleIcon";
import { CtaButton } from "@/components/ui/Buttons";
import { WORK } from "@/data/projects";

const STORY_ICON = { p: CircleAlert, b: Hammer, s: Rocket };

const Chapter = forwardRef(function Chapter({ project, active, mini }, ref) {
  return (
    <article ref={ref} className={`chapter${active ? " active" : ""}`} data-scene={project.id}>
      <div className="tagline">
        {project.tags.map((t) => (
          <span key={t.text} className={t.tone ? `tag ${t.tone}` : "tag"}>{t.text}</span>
        ))}
      </div>
      <h3>{project.name}</h3>

      <div className="psb">
        {project.story.map((row) => {
          const RowIcon = STORY_ICON[row.kind];
          return (
            <div key={row.label} className={row.kind}>
              <span className="ic"><RowIcon aria-hidden="true" /></span>
              <p><strong>{row.label}</strong><span>{row.text}</span></p>
            </div>
          );
        })}
      </div>

      {project.stack && (
        <div className="stack" aria-label={WORK.stackLabel}>
          {project.stack.map(([slug, title]) => <SimpleIcon key={slug} slug={slug} title={title} />)}
        </div>
      )}

      <div className="links">
        {project.links.map((l) => (
          <CtaButton key={l.label} cta={{ kind: l.kind || "link", variant: l.variant, icon: l.icon, label: l.label, href: l.href }} />
        ))}
      </div>

      <div className="mini">{mini}</div>
    </article>
  );
});

export default Chapter;
