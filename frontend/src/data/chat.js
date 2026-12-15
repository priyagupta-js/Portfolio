// Chat widget text and pre-defined answers, from content.json.
// Typed questions go to the FastAPI backend (lib/chatApi.js). The pre-defined
// answers are used for the suggestion chips (instant, no API call) and as the
// fallback when the backend can't be reached.
// sources: [label, section link] pairs shown as small pills under the answer.
import content from "./content.json";

export const CHAT = content.chat;
export const CHAT_GREETING = content.chat.greeting;
export const CHAT_QA = content.chat.qa;

// Lower case, punctuation removed, single spaces: "What's your stack?" → "whats your stack"
const normalise = (text) => text.toLowerCase().replace(/[^\w\s]/g, "").replace(/\s+/g, " ").trim();

/**
 * Find the pre-defined answer whose question matches the text exactly
 * (ignoring case and punctuation). Anything else goes to the backend.
 */
export function findAnswer(text) {
  const t = normalise(text);
  return CHAT_QA.find((x) => normalise(x.q) === t) || null;
}
