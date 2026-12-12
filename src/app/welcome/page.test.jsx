import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import WelcomePage from "./page";
import { getSeason } from "@/lib/season";

// Only the date lookup is faked; the wording helpers are real
jest.mock("@/lib/season", () => ({
  ...jest.requireActual("@/lib/season"),
  getSeason: jest.fn(),
}));

jest.mock("@/app/login/GoogleSignInButton", () => {
  function MockGoogleSignInButton({ label = "Sign in with Google", variant = "google" }) {
    return <button data-variant={variant}>{label}</button>;
  }
  return MockGoogleSignInButton;
});

jest.mock("next/image", () => {
  function MockImage({ src, alt, width, height, className }) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
      />
    );
  }
  return MockImage;
});

jest.mock("next/link", () => {
  function MockLink({ children, href, ...props }) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }
  return MockLink;
});

describe("WelcomePage", () => {
  beforeEach(() => {
    getSeason.mockReturnValue({ status: "off", daysUntilStart: 171, weeksUntilStart: 25 });
  });

  it("renders the headline as the page's h1", () => {
    render(<WelcomePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Stock up before the rain.",
    );
  });

  it("introduces Bitbit's three moods", () => {
    render(<WelcomePage />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Bitbit keeps watch" }),
    ).toBeInTheDocument();
    for (const title of ["All stocked up", "Running low", "Ran out"]) {
      expect(
        screen.getByRole("heading", { level: 3, name: title }),
      ).toBeInTheDocument();
    }
  });

  it.each([
    [{ status: "before", daysUntilStart: 33, weeksUntilStart: 5 }, "Rainy season starts in 5 weeks."],
    [{ status: "before", daysUntilStart: 3, weeksUntilStart: 1 }, "Rainy season starts this week."],
    [{ status: "during", daysUntilStart: null, weeksUntilStart: null }, "It's rainy season. Is your pantry ready?"],
  ])("shows a season note when the season is close (%o)", (season, note) => {
    getSeason.mockReturnValue(season);
    render(<WelcomePage />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it("has no season note in the off season", () => {
    render(<WelcomePage />);
    expect(screen.queryByText(/rainy season (starts|is about)/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/It's rainy season/)).not.toBeInTheDocument();
  });

  it("signs the footer with the Pantry logo", () => {
    render(<WelcomePage />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Pantry", { selector: ".sr-only" })).toBeInTheDocument();
    expect(
      within(footer).getByText(`© ${new Date().getFullYear()} Pantry`),
    ).toBeInTheDocument();
  });

  it("shows how Pantry watches a typhoon kit", () => {
    render(<WelcomePage />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Your typhoon kit, counted" }),
    ).toBeInTheDocument();
    for (const title of [
      "Flagged before it runs out",
      "Straight onto your shopping list",
      "A heads-up before June",
      "Ask Bitbit",
    ]) {
      expect(screen.getByRole("heading", { level: 3, name: title })).toBeInTheDocument();
    }
    // The sample kit is summed up for screen readers; its rows are inert
    const kit = screen.getByRole("figure");
    expect(within(kit).getByText("5 of 7 ready")).toBeInTheDocument();
    expect(
      within(kit).getByText("An example kit: canned goods are low and candles are out."),
    ).toBeInTheDocument();
  });

  it("puts a theme menu beside Sign in", () => {
    render(<WelcomePage />);
    const signIn = screen.getByRole("button", { name: "Sign in with Google" });
    const themeMenu = screen.getByRole("button", { name: /^Theme/ });
    expect(signIn.parentElement).toContainElement(themeMenu);
    expect(themeMenu).toHaveAttribute("aria-haspopup", "menu");
    // The phone preview starts light, and follows the theme once it's known
    expect(document.querySelector("[data-theme]")).toHaveAttribute("data-theme", "light");
  });

  it("flips the phone preview with the theme menu", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem("pantry-theme", "dark");
    render(
      <ThemeProvider>
        <WelcomePage />
      </ThemeProvider>
    );
    const screenEl = () => document.querySelector("[data-theme]");
    expect(screenEl()).toHaveAttribute("data-theme", "dark");

    await user.click(screen.getByRole("button", { name: "Theme: Dark" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Light" }));
    expect(screenEl()).toHaveAttribute("data-theme", "light");
    expect(screenEl()).toHaveClass("light");

    window.localStorage.clear();
    document.documentElement.className = "";
  });

  it("links 'See how it works' to the kit section, which can take focus", () => {
    render(<WelcomePage />);
    expect(screen.getByRole("link", { name: "See how it works" })).toHaveAttribute("href", "#kit");
    expect(document.getElementById("kit")).toHaveAttribute("tabindex", "-1");
  });

  it("glides down to the kit when 'See how it works' is clicked", async () => {
    const user = userEvent.setup();
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<WelcomePage />);

    await user.click(screen.getByRole("link", { name: "See how it works" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(document.getElementById("kit")).toHaveFocus();
    delete Element.prototype.scrollIntoView;
    window.history.replaceState(null, "", "/");
  });

  it("offers Google sign-in in the hero and the closing call to action", () => {
    render(<WelcomePage />);
    expect(
      screen.getAllByRole("button", { name: "Get started with Google" }),
    ).toHaveLength(2);
  });

  it("signs in with Google straight from the top bar, with no stop at /login", () => {
    render(<WelcomePage />);
    // It just reads "Sign in"; screen readers also hear "with Google"
    const signIn = screen.getByRole("button", { name: "Sign in with Google" });
    expect(signIn).toHaveAttribute("data-variant", "outline");
    expect(signIn.querySelector(".sr-only")).toHaveTextContent("with Google");
    expect(signIn.querySelector(".sr-only")).not.toHaveClass("sm:not-sr-only");
    expect(document.querySelector('a[href="/login"]')).not.toBeInTheDocument();
  });

  it("describes the phone preview for screen readers", () => {
    render(<WelcomePage />);
    expect(
      screen.getByRole("img", { name: "Preview of the stock list" }),
    ).toBeInTheDocument();
  });
});
