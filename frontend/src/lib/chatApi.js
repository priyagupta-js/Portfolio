// Client for the FastAPI chat backend (backend/app/routers/chat.py).
// NEXT_PUBLIC_API_URL is baked into the static build; without it every call
// fails and the widget falls back to its pre-written answers.

export const MAX_MESSAGE_CHARS = 500; // same caps as backend/app/chatbot/schemas.py
const MAX_TURN_CHARS = 1000;
const HISTORY_TURNS = 6;
const TIMEOUT_MS = 25000; // a Render cold start can take this long

const apiUrl = () => (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

/**
 * Turn the widget's messages into the backend's history format:
 * last few real messages, oldest first, as { role, content }.
 */
export function toHistory(messages) {
  return messages
    .filter((m) => m.text && !m.typing && !m.fallback && !m.greeting)
    .slice(-HISTORY_TURNS)
    .map((m) => ({
      role: m.who === "me" ? "user" : "assistant",
      content: m.text.slice(0, MAX_TURN_CHARS),
    }));
}

/**
 * Ask the backend. Resolves to { text, sources } with sources as
 * [label, href] pairs (the shape ChatPanel renders); throws on any failure.
 */
export async function askChat(message, history = [], { signal } = {}) {
  const base = apiUrl();
  if (!base) throw new Error("NEXT_PUBLIC_API_URL is not set");

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
  const onAbort = () => timeout.abort();
  signal?.addEventListener("abort", onAbort);

  try {
    const res = await fetch(`${base}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message.slice(0, MAX_MESSAGE_CHARS), history }),
      signal: timeout.signal,
    });
    if (!res.ok) throw new Error(`Chat request failed (${res.status})`);
    const data = await res.json();
    if (typeof data.reply !== "string" || !data.reply) throw new Error("Chat reply is empty");
    return {
      text: data.reply,
      sources: (data.sources || []).map((s) => [s.label, s.href]),
    };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

/** Fire-and-forget GET /health so a sleeping Render instance starts waking up. */
export function wakeBackend() {
  const base = apiUrl();
  if (!base) return;
  fetch(`${base}/health`).catch(() => {});
}
