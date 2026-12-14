// Pre-defined chat answers (Phase 2). In a later phase the chat will call the
// FastAPI backend instead; until then the widget matches questions against this list.
// sources: [label, section link] pairs shown as small pills under the answer.

export const CHAT_GREETING =
  "Hi, I'm Priya's assistant. Ask me what she's shipped, how she works, or whether she's available.";

export const CHAT_NOTE =
  "Answers are pre-written for now. The live version will run on the FastAPI backend.";

export const CHAT_QA = [
  {
    q: "What have you shipped?",
    a: "The Orbit ISS website and its OCEAN training catalogue are live, and orgMind, a permission-aware document Q&A system, is complete. AgentFlow AI is in progress.",
    sources: [["Shipped work", "#work"]],
  },
  {
    q: "Are you open to work?",
    a: "Yes. I'm open to full-time Full-Stack AI Engineer roles, and I take on one or two freelance projects at a time.",
    sources: [["Contact", "#contact"]],
  },
  {
    q: "How do you deliver a project?",
    a: "Understand the problem, design it, build it end to end, ship it, then improve it from real use. Clients get a fixed quote and weekly demos.",
    sources: [["Process", "#how"], ["Services", "#services"]],
  },
  {
    q: "What's your stack?",
    a: "Next.js, React and Tailwind on the frontend; Python with FastAPI or Node.js on the backend; MongoDB and Neo4j for data; and LLM APIs for retrieval and agents.",
    sources: [["Tools", "#skills"]],
  },
];

/**
 * Find the best pre-defined answer for a question (same rules as the prototype):
 * 1. exact match on the question text, otherwise
 * 2. any word longer than 3 letters from a stored question appears in the input.
 */
export function findAnswer(text) {
  const t = text.toLowerCase();
  return (
    CHAT_QA.find((x) => x.q.toLowerCase() === t) ||
    CHAT_QA.find((x) =>
      x.q.toLowerCase().split(/\W+/).filter((w) => w.length > 3).some((w) => t.includes(w)),
    ) ||
    null
  );
}
