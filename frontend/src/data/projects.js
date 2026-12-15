// "Shipped work" chapters and the text inside their animated scenes, from content.json.
// Each project's scene (components/work/scenes/) is matched by `id`.
//
// tags: tone "ai" (iris), "free" (saffron) or "" (grey)
// story: the Problem / Built / Shipped rows (kind "p" | "b" | "s")
// stack: [simple-icons slug, title] pairs shown as small logos
// links.kind: "soon" shows a "coming soon" message instead of navigating
import content from "./content.json";

const { projects, demos, ...work } = content.work;

export const WORK = work;
export const PROJECTS = projects;
export const ORGMIND_DEMO = demos.orgmind;
export const ORBIT_DEMO = demos.orbit;
export const OCEAN_DEMO = demos.ocean;
export const AGENTFLOW_DEMO = demos.agentflow;
