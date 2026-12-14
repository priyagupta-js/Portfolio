// Hero section, "Recently shipped" card and the audience switch.

export const HERO = {
  status: "Open to full-stack AI roles and freelance projects",
  // The headline is split into words for the reveal animation.
  // `highlight` is the part shown in iris blue.
  title: { plain: "I turn problems into", highlight: "shipped products." },
  lede:
    "Full-stack developer in Pune, now building AI agents and automation. I take products from the first conversation to production: frontend, backend, data and deployment. For teams as an engineer, for businesses as a freelancer.",
  meta: [
    { icon: "MapPin", text: "Pune, India" },
    { icon: "Briefcase", text: "Software Engineer" },
    { icon: "Globe", text: "Freelancing since 2022" },
  ],
};

// Shown in the hero when the chat is minimised or floating.
// status: the label on the right; tone: "live" (green dot) or "wip" (saffron dot).
export const SHIPPED = [
  { icon: "ShieldCheck", name: "orgMind", desc: "Permission-aware document Q&A", status: "Complete", tone: "live", href: "#work" },
  { icon: "Building2", name: "Orbit ISS", desc: "Corporate website", status: "Live", tone: "live", href: "https://orbitiss.com", external: true },
  { icon: "GraduationCap", name: "OCEAN Training", desc: "Course catalogue", status: "Live", tone: "live", href: "https://ocean.orbitiss.com", external: true },
  { icon: "Workflow", name: "AgentFlow AI", desc: "AI agent workflows", status: "Building", tone: "wip", href: "#work" },
];

// "What brings you here" switch below the hero.
// cta.kind: "resume" opens the resume PDF, "link" is a normal anchor.
// cta.intent pre-selects the option in the contact form.
export const AUDIENCES = {
  hire: {
    tab: "I'm hiring",
    tabIcon: "Users",
    heading: "Hiring a full-stack AI engineer?",
    text: "Full-stack developer with four years of shipping client work, now a software engineer building AI agents and automation.",
    ctas: [
      { kind: "resume", label: "View resume", icon: "FileText", variant: "primary" },
      { kind: "link", label: "Contact me", icon: "Mail", variant: "ghost", href: "#contact", intent: "role" },
    ],
  },
  build: {
    tab: "I have a project",
    tabIcon: "Hammer",
    heading: "Need a web app, website or AI automation?",
    text: "Freelancing since 2022. Fixed quotes, weekly demos and a launch you can rely on.",
    ctas: [
      { kind: "link", label: "See services", icon: "ListChecks", variant: "primary", href: "#services" },
      { kind: "link", label: "Start a project", icon: "Send", variant: "ghost", href: "#contact", intent: "project" },
    ],
  },
};
