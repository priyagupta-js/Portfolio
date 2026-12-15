import { render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { UIProvider } from "@/components/providers/UIProvider";
import content from "@/data/content.json";

const renderPage = () => render(<UIProvider><Home /></UIProvider>);

test("page text comes from content.json", () => {
  const { container } = renderPage();
  const text = container.textContent;
  const expected = [
    content.hero.status, content.hero.lede, ...content.hero.ctas.map((c) => c.label),
    content.process.heading, content.work.heading, content.experience.heading,
    content.services.heading, content.skills.heading, content.about.heading, content.contact.heading,
    ...content.work.projects.map((p) => p.name),
    ...content.experience.items.map((i) => i.title),
    ...content.services.items.map((s) => s.title),
    ...content.chat.qa.map((x) => x.q),
    content.footer.copyright, content.site.email,
  ];
  expected.forEach((s) => expect(text).toContain(s));
});

test("nav links and the photo follow content.json", () => {
  renderPage();
  const nav = screen.getByRole("navigation", { name: content.nav.mainNavLabel });
  const labels = [...nav.querySelectorAll("a")].map((a) => a.textContent);
  expect(labels).toEqual(content.nav.links.map((l) => l.label));
  expect(screen.getByAltText(content.about.photoAlt)).toHaveAttribute("src", `/Portfolio${content.site.photoFile}`);
});
