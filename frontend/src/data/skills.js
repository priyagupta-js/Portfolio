// "Tools I use": scrolling marquee + skill cards, from content.json.
// `logo` is a simple-icons slug; `icon` is a lucide name, used where no brand logo exists.
import content from "./content.json";

const { marquee, groups, ...skills } = content.skills;

export const SKILLS = skills;
export const MARQUEE = marquee;
export const SKILL_GROUPS = groups;
