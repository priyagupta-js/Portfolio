// "Tools I use": scrolling marquee + four skill cards.
// Logos: `logo` is a simple-icons slug (https://simpleicons.org);
// `icon` is a lucide icon name, used where no brand logo exists.

export const SKILLS = {
  heading: "Tools I use",
  intro: "Full-stack foundations, with AI and automation on top.",
};

export const MARQUEE = [
  ["nextdotjs", "Next.js"], ["react", "React"], ["tailwindcss", "Tailwind CSS"], ["javascript", "JavaScript"],
  ["python", "Python"], ["fastapi", "FastAPI"], ["nodedotjs", "Node.js"], ["express", "Express"],
  ["mongodb", "MongoDB"], ["neo4j", "Neo4j"], ["cloudflare", "Cloudflare"], ["git", "Git"],
  ["github", "GitHub"], ["pytest", "pytest"], ["wordpress", "WordPress"],
];

export const SKILL_GROUPS = [
  {
    title: "Frontend", icon: "PanelsTopLeft",
    items: [{ logo: "nextdotjs", name: "Next.js" }, { logo: "react", name: "React" }, { logo: "tailwindcss", name: "Tailwind CSS" }, { logo: "javascript", name: "JavaScript" }],
  },
  {
    title: "Backend", icon: "Server",
    items: [{ logo: "python", name: "Python" }, { logo: "fastapi", name: "FastAPI" }, { logo: "nodedotjs", name: "Node.js" }, { logo: "mongodb", name: "MongoDB" }],
  },
  {
    title: "AI and automation", icon: "Sparkles",
    items: [
      { icon: "MessageSquareText", name: "LLM APIs" },
      { icon: "SearchCheck", name: "RAG and retrieval" },
      { icon: "Workflow", name: "AI agents", badge: "Learning" },
      { logo: "neo4j", name: "Knowledge graphs" },
    ],
  },
  {
    title: "Infra and tools", icon: "Cloud",
    items: [{ logo: "cloudflare", name: "Cloudflare R2" }, { logo: "git", name: "Git and GitHub" }, { logo: "pytest", name: "pytest" }, { logo: "wordpress", name: "WordPress" }],
  },
];
