import React from "react";
import { render, screen } from "@testing-library/react";
import WelcomePage from "./page";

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
  it("renders the headline as the page's h1", () => {
    render(<WelcomePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Know what you have. Never run out.",
    );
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
