// "From problem to production" pipeline steps.
// `example` is the small iris line that appears when the step lights up.
export const PROCESS = {
  heading: "From problem to production",
  intro: "Every project follows the same path. I own each step, so nothing gets lost between design, code and launch.",
  steps: [
    { icon: "Target", title: "Understand", text: "Who has the problem, what it costs them and what success looks like.", example: "orgMind: who may see which document?" },
    { icon: "PenTool", title: "Design", text: "Data model, architecture and screens, agreed before code.", example: "Permissions checked before retrieval" },
    { icon: "CodeXml", title: "Build", text: "Frontend, backend, AI and data, with demos along the way.", example: "FastAPI, Neo4j, Next.js" },
    { icon: "Rocket", title: "Ship", text: "Tested, deployed and handed over with docs.", example: "Orbit ISS: live for three countries" },
    { icon: "RefreshCw", title: "Improve", text: "Measure real use, fix what matters, add what's next.", example: "Audit logs show what users ask" },
  ],
};
