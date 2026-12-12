import React from "react";
import { render, screen, within } from "@testing-library/react";
import WelcomePage from "./page";
import { getSeason } from "@/lib/season";

// Only the date lookup is faked; the wording helpers are real
jest.mock("@/lib/season", () => ({
  ...jest.requireActual("@/lib/season"),
  getSeason: jest.fn(),
}));

jest.mock("@/app/login/GoogleSignInButton", () => {
  function MockGoogleSignInButton({ label = "Sign in with Google" }) {
    return <button>{label}</button>;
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
    [{ status: "before", daysUntilStart: 33, weeksUntilStart: 5 }, "Rainy season starts in 5 weeks"],
    [{ status: "before", daysUntilStart: 3, weeksUntilStart: 1 }, "Rainy season starts this week"],
    [{ status: "during", daysUntilStart: null, weeksUntilStart: null }, "It's rainy season. Is your pantry ready?"],
    [{ status: "off", daysUntilStart: 171, weeksUntilStart: 25 }, "Be ready for the next rainy season"],
  ])("shows a season note (%o)", (season, note) => {
    getSeason.mockReturnValue(season);
    render(<WelcomePage />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it("signs the footer with the Pantry logo", () => {
    render(<WelcomePage />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Pantry", { selector: ".sr-only" })).toBeInTheDocument();
    expect(
      within(footer).getByText(`© ${new Date().getFullYear()} Pantry`),
    ).toBeInTheDocument();
  });

  it("lists the app's features", () => {
    render(<WelcomePage />);
    for (const title of [
      "Stock list",
      "Low-stock alerts",
      "Shopping list",
      "AI assistant",
    ]) {
      expect(
        screen.getByRole("heading", { level: 3, name: title }),
      ).toBeInTheDocument();
    }
  });

  it("explains how to get started in three steps", () => {
    render(<WelcomePage />);
    for (const title of [
      "Sign in with Google",
      "Add your items",
      "Update as you go",
    ]) {
      expect(
        screen.getByRole("heading", { level: 3, name: title }),
      ).toBeInTheDocument();
    }
  });

  it("offers Google sign-in in the hero and the closing call to action", () => {
    render(<WelcomePage />);
    expect(
      screen.getAllByRole("button", { name: "Get started with Google" }),
    ).toHaveLength(2);
  });

  it("links to the login page from the top bar", () => {
    render(<WelcomePage />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("describes the phone preview for screen readers", () => {
    render(<WelcomePage />);
    expect(
      screen.getByRole("img", { name: "Preview of the stock list" }),
    ).toBeInTheDocument();
  });
});
