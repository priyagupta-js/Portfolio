import { render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { UIProvider } from "@/components/providers/UIProvider";

const renderPage = () => render(<UIProvider><Home /></UIProvider>);

test("renders every section of the one-page site", () => {
  const { container } = renderPage();
  const ids = [...container.querySelectorAll("main section[id]")].map((s) => s.id);
  expect(ids).toEqual(["top", "how", "work", "experience", "services", "skills", "about", "contact"]);
});

test("headline is readable as one sentence", () => {
  renderPage();
  expect(screen.getByRole("heading", { level: 1, name: "I turn problems into shipped products." })).toBeInTheDocument();
});

test("search / command menu was removed from the header", () => {
  renderPage();
  expect(screen.queryByRole("button", { name: /command menu/i })).not.toBeInTheDocument();
});

test("resume links point to the PDF under the /Portfolio base path", () => {
  renderPage();
  const links = screen.getAllByRole("link", { name: /resume/i });
  expect(links.length).toBeGreaterThan(0);
  links.forEach((a) => expect(a).toHaveAttribute("href", "/Portfolio/assets/resume/Priya_Gupta_Resume.pdf"));
});
