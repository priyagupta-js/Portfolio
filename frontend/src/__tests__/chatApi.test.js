import { askChat, toHistory, wakeBackend } from "@/lib/chatApi";

const API = "http://api.test/"; // trailing slash on purpose

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_API_URL", API));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("askChat posts to /chat and maps sources to [label, href] pairs", async () => {
  const fetchMock = vi.fn(async () =>
    new Response(JSON.stringify({ reply: "Hi", in_scope: true, sources: [{ label: "About", href: "#about" }] })),
  );
  vi.stubGlobal("fetch", fetchMock);
  await expect(askChat("Who are you?", [{ role: "user", content: "x" }])).resolves.toEqual({
    text: "Hi",
    sources: [["About", "#about"]],
  });
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("http://api.test/chat");
  expect(init.headers["Content-Type"]).toBe("application/json");
  expect(JSON.parse(init.body)).toEqual({ message: "Who are you?", history: [{ role: "user", content: "x" }] });
});

test("askChat trims messages to the backend limit", async () => {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ reply: "ok", in_scope: true, sources: [] })));
  vi.stubGlobal("fetch", fetchMock);
  await askChat("x".repeat(600));
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).message).toHaveLength(500);
});

test.each([
  ["HTTP error", () => new Response("{}", { status: 429 })],
  ["empty reply", () => new Response(JSON.stringify({ reply: "", in_scope: true }))],
  ["not JSON", () => new Response("oops")],
])("askChat throws on %s", async (_name, respond) => {
  vi.stubGlobal("fetch", vi.fn(async () => respond()));
  await expect(askChat("hi")).rejects.toThrow();
});

test("askChat gives up after the timeout", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", vi.fn((_url, { signal }) => new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
  })));
  const result = expect(askChat("hi")).rejects.toThrow();
  await vi.advanceTimersByTimeAsync(25000);
  await result;
});

test("toHistory keeps the last 6 real messages as user/assistant turns", () => {
  const messages = [
    { id: 0, who: "bot", text: "Hello", greeting: true },
    ...Array.from({ length: 8 }, (_, i) => ({ id: i + 1, who: i % 2 ? "bot" : "me", text: `m${i}` })),
    { id: 20, who: "bot", fallback: true },
    { id: 21, who: "bot", typing: true },
  ];
  const history = toHistory(messages);
  expect(history).toHaveLength(6);
  expect(history[0]).toEqual({ role: "user", content: "m2" });
  expect(history[5]).toEqual({ role: "assistant", content: "m7" });
});

test("wakeBackend calls /health and ignores failures", async () => {
  const fetchMock = vi.fn(() => Promise.reject(new Error("asleep")));
  vi.stubGlobal("fetch", fetchMock);
  wakeBackend();
  expect(fetchMock).toHaveBeenCalledWith("http://api.test/health");
});
