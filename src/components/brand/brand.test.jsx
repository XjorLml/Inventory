import { render, screen } from "@testing-library/react";
import Wordmark from "./Wordmark";
import Logo from "./Logo";

describe("Wordmark", () => {
  it("reads as the single word Pantry", () => {
    render(
      <button type="button">
        <Wordmark />
      </button>,
    );
    expect(screen.getByRole("button", { name: "Pantry" })).toBeInTheDocument();
  });

  it("shows lowercase pantry with 'ant' highlighted", () => {
    const { container } = render(<Wordmark />);
    const visual = container.querySelector("[aria-hidden='true']");
    expect(visual).toHaveTextContent(/^pantry$/);
    expect(visual.querySelector(".text-brand")).toHaveTextContent(/^ant$/);
  });

  it("takes a size class", () => {
    const { container } = render(<Wordmark className="text-5xl" />);
    expect(container.firstChild).toHaveClass("text-5xl", "font-heading");
  });
});

describe("Logo", () => {
  it("pairs Bitbit's head, decorative, with the wordmark", () => {
    const { container } = render(<Logo markSize={34} />);
    const head = container.querySelector("img");
    expect(head).toHaveAttribute("alt", "");
    expect(head.getAttribute("src")).toContain("bitbit-head.webp");
    expect(head).toHaveAttribute("width", "34");
    expect(screen.getByText("Pantry")).toHaveClass("sr-only");
  });
});
