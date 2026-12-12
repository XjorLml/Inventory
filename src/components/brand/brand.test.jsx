import { render, screen } from "@testing-library/react";
import Wordmark from "./Wordmark";
import Logo from "./Logo";
import BitbitMark from "@/components/mascot/BitbitMark";
import { MARK_SHAPES, markShapes, markShapesMarkup } from "@/components/mascot/mark";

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

describe("BitbitMark", () => {
  it("is hidden from assistive tech by default", () => {
    const { container } = render(<BitbitMark />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("can be named when it stands alone", () => {
    render(<BitbitMark title="Bitbit" />);
    expect(screen.getByRole("img", { name: "Bitbit" })).toBeInTheDocument();
  });

  it("draws every shape from the shared mark data", () => {
    const { container } = render(<BitbitMark size={48} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("width", "48");
    expect(svg.children).toHaveLength(MARK_SHAPES.length);
  });

  it.each(["worried", "sad"])("draws brows and a different mouth when %s", (mood) => {
    const { container } = render(<BitbitMark mood={mood} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("data-mood", mood);
    // Two brows on top of the happy face
    expect(svg.children).toHaveLength(MARK_SHAPES.length + 2);
    const mouth = (shapes) => shapes.at(-1).attrs.d;
    expect(mouth(markShapes(mood))).not.toBe(mouth(MARK_SHAPES));
  });

  it("falls back to the happy face for an unknown mood", () => {
    expect(markShapes("grumpy")).toEqual(MARK_SHAPES);
  });
});

describe("markShapesMarkup", () => {
  it("serialises the shapes as SVG with kebab-case attributes", () => {
    const markup = markShapesMarkup();
    expect(markup).toContain('stroke-linecap="round"');
    expect(markup).not.toContain("strokeLinecap");
    expect(markup.match(/<(path|circle|ellipse) /g)).toHaveLength(MARK_SHAPES.length);
  });
});

describe("Logo", () => {
  it("pairs the decorative mark with the wordmark", () => {
    const { container } = render(<Logo />);
    expect(container.querySelector("svg[aria-hidden='true']")).toBeInTheDocument();
    expect(screen.getByText("Pantry")).toHaveClass("sr-only");
  });
});
