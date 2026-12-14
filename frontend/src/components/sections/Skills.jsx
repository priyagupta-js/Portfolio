// "Tools I use": endless logo marquee (pauses on hover) and four skill cards.
import { MARQUEE, SKILL_GROUPS, SKILLS } from "@/data/skills";
import Icon from "@/components/ui/Icon";
import SimpleIcon from "@/components/ui/SimpleIcon";

export default function Skills() {
  // The list is rendered twice so the CSS slide (-50%) loops without a gap.
  const pills = [...MARQUEE, ...MARQUEE];

  return (
    <section className="block" id="skills">
      <div className="wrap">
        <div className="sec-head rv"><h2>{SKILLS.heading}</h2><p>{SKILLS.intro}</p></div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {pills.map(([slug, name], i) => (
            <span key={i} className="pill"><SimpleIcon slug={slug} />{name}</span>
          ))}
        </div>
      </div>
      <div className="wrap">
        <div className="skills">
          {SKILL_GROUPS.map((g) => (
            <div key={g.title} className="sk spot rv">
              <h3><Icon name={g.icon} />{g.title}</h3>
              <ul>
                {g.items.map((item) => (
                  <li key={item.name}>
                    {item.logo
                      ? <SimpleIcon slug={item.logo} />
                      : <span className="si"><Icon name={item.icon} /></span>}
                    {item.name}
                    {item.badge && <span className="grow">{item.badge}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
