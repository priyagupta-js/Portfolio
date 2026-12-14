import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

test("renders scaffold heading", () => {
  render(<Home />);
  expect(screen.getByRole("heading")).toBeInTheDocument();
});
