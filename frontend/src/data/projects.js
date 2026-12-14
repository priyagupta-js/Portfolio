// "Shipped work" chapters. Each project has an animated scene on the right
// (see components/work/scenes/), matched by `id`.
//
// tags: tone "ai" (iris), "free" (saffron) or "" (grey)
// story: the Problem / Built / Shipped rows
// stack: simple-icons slugs (https://simpleicons.org) shown as small logos
// links.kind: "soon" shows a "coming soon" message instead of navigating

export const WORK = {
  heading: "Shipped work",
  intro: "The problem, what I built, and where it runs now. Scroll to step through each project.",
};

export const PROJECTS = [
  {
    id: "orgmind",
    name: "orgMind",
    tags: [{ text: "AI system", tone: "ai" }, { text: "Full stack", tone: "" }, { text: "Personal project", tone: "" }],
    story: [
      { kind: "p", label: "Problem", text: "Company knowledge lives in PDFs. A normal chatbot over them would show restricted documents to anyone who asks." },
      { kind: "b", label: "Built", text: "Question answering that checks each person's department and role before reading a document, plus an admin portal, audit logs and signed PDF previews." },
      { kind: "s", label: "Shipped", text: "Complete end to end, with backend tests and frontend lint and build checks. Live demo coming." },
    ],
    stack: [
      ["fastapi", "FastAPI"], ["mongodb", "MongoDB"], ["neo4j", "Neo4j"],
      ["cloudflare", "Cloudflare R2"], ["nextdotjs", "Next.js"], ["tailwindcss", "Tailwind CSS"],
    ],
    links: [
      { kind: "soon", label: "Read case study", icon: "BookOpen", variant: "primary" },
      { href: "https://github.com/priyagupta-js/orgMind", label: "Code", icon: "Github", variant: "ghost" },
    ],
  },
  {
    id: "orbit",
    name: "Orbit ISS",
    tags: [{ text: "Freelance", tone: "free" }, { text: "Business website", tone: "" }],
    story: [
      { kind: "p", label: "Problem", text: "An industrial inspection and survey company with offices in the UAE, USA and India needed one site to present its services and bring in quote requests." },
      { kind: "b", label: "Built", text: "Services, industries, education hub, resources and careers pages, with a quote request form." },
      { kind: "s", label: "Shipped", text: "Live at orbitiss.com. [Add a result: enquiries, launch date or client quote.]" },
    ],
    links: [{ href: "https://orbitiss.com", label: "Visit orbitiss.com", icon: "ExternalLink", variant: "ghost" }],
  },
  {
    id: "ocean",
    name: "OCEAN Training",
    tags: [{ text: "Freelance", tone: "free" }, { text: "Training platform", tone: "" }],
    story: [
      { kind: "p", label: "Problem", text: "Orbit ISS's training programmes needed a catalogue where learners could find the right course and sign up." },
      { kind: "b", label: "Built", text: "Category filters, course cards with level, format and price, and learner accounts." },
      { kind: "s", label: "Shipped", text: "Live at ocean.orbitiss.com. [Add a result: courses listed or learners enrolled.]" },
    ],
    links: [{ href: "https://ocean.orbitiss.com", label: "Visit ocean.orbitiss.com", icon: "ExternalLink", variant: "ghost" }],
  },
  {
    id: "agentflow",
    name: "AgentFlow AI",
    tags: [{ text: "AI agents", tone: "ai" }, { text: "In progress", tone: "" }],
    story: [
      { kind: "p", label: "Problem", text: "[The problem AgentFlow solves, in one sentence.]" },
      { kind: "b", label: "Building", text: "[What the first version does.]" },
      { kind: "s", label: "Status", text: "In development. Follow along on GitHub." },
    ],
    links: [{ href: "https://github.com/priyagupta-js/agentflow-ai", label: "Repository", icon: "Github", variant: "ghost" }],
  },
];

// Content used inside the animated scenes.
export const ORGMIND_DEMO = {
  user: "Riya, Engineering",
  role: "Role: Developer  |  Clearance: Internal",
  question: "What's the policy for production access?",
  answer: "Production access needs a ticket approved by your team lead, and sessions expire after 8 hours.",
  docs: [
    { name: "Access-Policy-v3.pdf", result: "ok" },
    { name: "Eng-Onboarding.pdf", result: "ok" },
    { name: "Security-Incidents-2026.pdf", result: "no" },
  ],
};

export const OCEAN_DEMO = {
  filters: [
    { id: "all", label: "All courses" },
    { id: "field", label: "Field training" },
    { id: "tech", label: "Technical skills" },
    { id: "lead", label: "Leadership" },
  ],
  courses: [
    { cat: "field", title: "Pipeline Installation", format: "Self-paced", gradient: "linear-gradient(135deg,#4C5BD4,#8C9BFF)" },
    { cat: "tech", title: "Module Fabrication", format: "Self-paced", gradient: "linear-gradient(135deg,#1F8A70,#5BD6A2)" },
    { cat: "field", title: "Shipyard Training", format: "Self-paced", gradient: "linear-gradient(135deg,#2B6CB0,#63B3ED)" },
    { cat: "lead", title: "Leadership", format: "Free", gradient: "linear-gradient(135deg,#B7791F,#F4B740)" },
    { cat: "lead", title: "Presentation", format: "Self-paced", gradient: "linear-gradient(135deg,#9C4221,#F6AD55)" },
    { cat: "tech", title: "Industrial Vocational", format: "Free", gradient: "linear-gradient(135deg,#2C7A7B,#81E6D9)" },
  ],
};
