import { act, fireEvent, render, screen } from "@testing-library/react";
import ChatWidget from "@/components/chat/ChatWidget";
import { CHAT_QA, findAnswer } from "@/data/chat";

test("findAnswer matches exact questions and keywords", () => {
  expect(findAnswer("What's your stack?")).toBe(CHAT_QA[3]);
  expect(findAnswer("which stack do you use")).toBe(CHAT_QA[3]);
  expect(findAnswer("do you like pizza")).toBeNull();
});

test("clicking a suggestion shows the pre-defined answer and removes the chip", () => {
  vi.useFakeTimers();
  render(<ChatWidget />);
  fireEvent.click(screen.getByRole("button", { name: CHAT_QA[0].q }));
  act(() => vi.advanceTimersByTime(700));
  expect(screen.getByText(CHAT_QA[0].a)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: CHAT_QA[0].q })).not.toBeInTheDocument();
  vi.useRealTimers();
});

test("minimising the chat shows the Recently shipped card state", () => {
  const { container } = render(<ChatWidget />);
  fireEvent.click(screen.getByRole("button", { name: "Minimise chat" }));
  expect(container.querySelector(".hero-right")).toHaveAttribute("data-chat", "away");
  expect(container.querySelector(".chat")).toHaveClass("hidden");
});
