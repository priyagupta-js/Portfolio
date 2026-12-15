// Hero section, "Recently shipped" card and the audience switch, from content.json.
// shipped.items[].tone: "live" (green dot) or "wip" (saffron dot).
// audience cta.kind: "resume" opens the resume PDF, "link" is a normal anchor;
// cta.intent pre-selects the option in the contact form.
import content from "./content.json";

const { shipped, audienceSwitch, ...hero } = content.hero;

export const HERO = hero;
export const SHIPPED_CARD = shipped;
export const SHIPPED = shipped.items;
export const AUDIENCE_SWITCH = audienceSwitch;
export const AUDIENCES = audienceSwitch.audiences;
