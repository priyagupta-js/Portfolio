import { fireEvent, render, screen } from "@testing-library/react";
import Contact from "@/components/sections/Contact";
import { UIProvider } from "@/components/providers/UIProvider";
import { validateContact } from "@/data/contact";

test("validateContact uses the prototype's rules", () => {
  expect(validateContact({ name: "P", email: "x", message: "short" })).toEqual({ name: false, email: false, message: false });
  expect(validateContact({ name: "Priya", email: "p@x.io", message: "This message is long enough." }))
    .toEqual({ name: true, email: true, message: true });
});

test("empty submit marks all fields invalid and focuses the name", () => {
  const { container } = render(<UIProvider><Contact /></UIProvider>);
  fireEvent.click(screen.getByRole("button", { name: /send message/i }));
  expect(container.querySelectorAll(".field.invalid")).toHaveLength(3);
  expect(document.activeElement).toHaveAttribute("id", "fn");
});
