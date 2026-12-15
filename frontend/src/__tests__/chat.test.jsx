import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ChatWidget from "@/components/chat/ChatWidget";
import { CHAT, CHAT_QA, findAnswer } from "@/data/chat";

const API = "http://api.test";

const jsonResponse = (body, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));

// Mocked fetch: /health → ok; /chat → `chatReply` (a function so each test can choose).
function mockBackend(chatReply) {
  const fetchMock = vi.fn((url) => (url.endsWith("/health") ? jsonResponse({ status: "ok" }) : chatReply()));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const chatCalls = (fetchMock) => fetchMock.mock.calls.filter(([url]) => url === `${API}/chat`);

const typeQuestion = (text) => {
  fireEvent.change(screen.getByLabelText(CHAT.inputLabel), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: CHAT.sendLabel }));
};

beforeEach(() => vi.stubEnv("NEXT_PUBLIC_API_URL", API));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("findAnswer matches only the exact question, ignoring case and punctuation", () => {
  expect(findAnswer("What's your stack?")).toBe(CHAT_QA[3]);
  expect(findAnswer("  whats YOUR stack ")).toBe(CHAT_QA[3]);
  expect(findAnswer("What database does orgMind use?")).toBeNull(); // used to match "What have you shipped?"
  expect(findAnswer("which stack do you use")).toBeNull();
});

test("clicking a suggestion shows the pre-defined answer without calling the backend", async () => {
  const fetchMock = mockBackend(() => jsonResponse({}));
  vi.useFakeTimers();
  render(<ChatWidget />);
  fireEvent.click(screen.getByRole("button", { name: CHAT_QA[0].q }));
  await act(() => vi.advanceTimersByTimeAsync(700));
  expect(screen.getByText(CHAT_QA[0].a)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: CHAT_QA[0].q })).not.toBeInTheDocument();
  expect(chatCalls(fetchMock)).toHaveLength(0);
});

test("typed questions are answered by the backend, with source pills", async () => {
  const fetchMock = mockBackend(() =>
    jsonResponse({ reply: "orgMind uses Neo4j.", in_scope: true, sources: [{ label: "Shipped work", href: "#work" }] }),
  );
  render(<ChatWidget />);
  typeQuestion("What database does orgMind use?");

  expect(await screen.findByText("orgMind uses Neo4j.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Shipped work" })).toHaveAttribute("href", "#work");

  const [, init] = chatCalls(fetchMock)[0];
  expect(init.method).toBe("POST");
  expect(JSON.parse(init.body)).toEqual({ message: "What database does orgMind use?", history: [] });
});

test("out-of-scope replies from the backend are shown as they are", async () => {
  mockBackend(() => jsonResponse({ reply: "This is out of scope.", in_scope: false, sources: [] }));
  render(<ChatWidget />);
  typeQuestion("Is Priya married?");
  expect(await screen.findByText("This is out of scope.")).toBeInTheDocument();
});

test("earlier messages are sent as history (greeting excluded)", async () => {
  let n = 0;
  const fetchMock = mockBackend(() => jsonResponse({ reply: `Answer ${++n}`, in_scope: true, sources: [] }));
  render(<ChatWidget />);
  typeQuestion("First question");
  await screen.findByText("Answer 1");
  typeQuestion("Second question");
  await screen.findByText("Answer 2");

  const body = JSON.parse(chatCalls(fetchMock)[1][1].body);
  expect(body.history).toEqual([
    { role: "user", content: "First question" },
    { role: "assistant", content: "Answer 1" },
  ]);
});

test("backend errors show the contact fallback", async () => {
  mockBackend(() => jsonResponse({ detail: "The assistant is unavailable right now." }, 503));
  render(<ChatWidget />);
  typeQuestion("Tell me about AgentFlow");
  expect(await screen.findByRole("link", { name: CHAT.fallback.linkText })).toHaveAttribute("href", "#contact");
});

test("network failures show the contact fallback", async () => {
  mockBackend(() => Promise.reject(new TypeError("Failed to fetch")));
  render(<ChatWidget />);
  typeQuestion("Tell me about AgentFlow");
  expect(await screen.findByRole("link", { name: CHAT.fallback.linkText })).toBeInTheDocument();
});

test("without NEXT_PUBLIC_API_URL nothing is fetched and the fallback is shown", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "");
  const fetchMock = mockBackend(() => jsonResponse({}));
  render(<ChatWidget />);
  typeQuestion("Tell me about AgentFlow");
  expect(await screen.findByRole("link", { name: CHAT.fallback.linkText })).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
});

test("the backend is woken up with /health when the widget mounts", async () => {
  const fetchMock = mockBackend(() => jsonResponse({}));
  render(<ChatWidget />);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(`${API}/health`));
});

test("the question input is limited to the backend's 500 characters", () => {
  mockBackend(() => jsonResponse({}));
  render(<ChatWidget />);
  expect(screen.getByLabelText(CHAT.inputLabel)).toHaveAttribute("maxLength", "500");
});

test("minimising the chat shows the Recently shipped card state", () => {
  mockBackend(() => jsonResponse({}));
  const { container } = render(<ChatWidget />);
  fireEvent.click(screen.getByRole("button", { name: "Minimise chat" }));
  expect(container.querySelector(".hero-right")).toHaveAttribute("data-chat", "away");
  expect(container.querySelector(".chat")).toHaveClass("hidden");
});
