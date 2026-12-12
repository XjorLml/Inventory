import { act, fireEvent, render, screen } from "@testing-library/react";
import Bitbit, { DEFAULT_TIPS, DESCRIPTIONS } from "./Bitbit";

jest.mock("next/image", () => {
  function MockImage({ priority, ...props }) {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  }
  return MockImage;
});

const visibleImage = (container) => container.querySelector("img:not([aria-hidden])");

describe("Bitbit", () => {
  it("shows the happy mood by default, described for screen readers", () => {
    render(<Bitbit />);
    const img = screen.getByRole("img", { name: DESCRIPTIONS.happy });
    expect(img).toHaveAttribute("src", "/mascot/bitbit-happy.webp");
  });

  it.each(["worried", "sad"])("shows the %s mood", (mood) => {
    render(<Bitbit mood={mood} />);
    expect(screen.getByRole("img", { name: DESCRIPTIONS[mood] })).toHaveAttribute(
      "src",
      `/mascot/bitbit-${mood}.webp`,
    );
  });

  it("lets a pose override the mood", () => {
    render(<Bitbit mood="sad" pose="wave" />);
    expect(screen.getByRole("img", { name: DESCRIPTIONS.wave })).toHaveAttribute(
      "src",
      "/mascot/bitbit-wave.webp",
    );
  });

  it("falls back to happy for an unknown mood", () => {
    render(<Bitbit mood="grumpy" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "/mascot/bitbit-happy.webp");
  });

  it("is decorative with alt=''", () => {
    const { container } = render(<Bitbit mood="sad" alt="" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("accepts a custom description", () => {
    render(<Bitbit mood="worried" alt="Bitbit is worried: 3 items are low" />);
    expect(screen.getByRole("img", { name: "Bitbit is worried: 3 items are low" })).toBeInTheDocument();
  });

  it.each([
    ["sm", 64],
    ["md", 120],
    ["lg", 200],
    ["xl", 280],
    [90, 90],
  ])("renders size %s at %ipx", (size, px) => {
    render(<Bitbit size={size} />);
    expect(screen.getByRole("img")).toHaveAttribute("width", String(px));
  });

  it("crossfades to a new mood and reacts to it", () => {
    const { container, rerender } = render(<Bitbit mood="happy" />);
    rerender(<Bitbit mood="worried" />);

    expect(visibleImage(container)).toHaveAttribute("src", "/mascot/bitbit-worried.webp");
    const outgoing = container.querySelector("img[aria-hidden]");
    expect(outgoing).toHaveAttribute("src", "/mascot/bitbit-happy.webp");
    expect(outgoing).toHaveClass("fade-out");
    expect(container.querySelector(".motion-safe\\:animate-wobble")).toBeInTheDocument();

    fireEvent.animationEnd(outgoing);
    expect(container.querySelector("img[aria-hidden]")).not.toBeInTheDocument();
  });

  it("does not react on first render", () => {
    const { container } = render(<Bitbit mood="sad" />);
    expect(container.querySelector("[class*='animate-droop']")).not.toBeInTheDocument();
  });

  it("bobs gently in the rainy season", () => {
    const { container } = render(<Bitbit rainy />);
    expect(container.firstChild).toHaveClass("motion-safe:animate-bob");
  });

  describe("interactive", () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it("is a button that shows a tip in a live region", () => {
      const { container } = render(<Bitbit mood="worried" interactive />);
      const button = screen.getByRole("button", { name: `${DESCRIPTIONS.worried}. Get a tip` });
      expect(screen.getByRole("status")).toBeEmptyDOMElement();

      fireEvent.click(button);

      expect(screen.getByRole("status")).toHaveTextContent(DEFAULT_TIPS.worried[0]);
      expect(container.querySelector("[class*='animate-wiggle']")).toBeInTheDocument();
    });

    it("cycles through tips, also after one hides itself", () => {
      render(<Bitbit interactive tips={["One", "Two", "Three"]} />);
      const button = screen.getByRole("button");

      fireEvent.click(button);
      expect(screen.getByRole("status")).toHaveTextContent("One");
      fireEvent.click(button);
      expect(screen.getByRole("status")).toHaveTextContent("Two");

      act(() => jest.advanceTimersByTime(5000));
      expect(screen.getByRole("status")).toBeEmptyDOMElement();

      fireEvent.click(button);
      expect(screen.getByRole("status")).toHaveTextContent("Three");
      fireEvent.click(button);
      expect(screen.getByRole("status")).toHaveTextContent("One");
    });

    it("uses a plain label when the art is decorative", () => {
      render(<Bitbit interactive alt="" />);
      expect(screen.getByRole("button", { name: "Get a tip from Bitbit" })).toBeInTheDocument();
    });
  });
});
