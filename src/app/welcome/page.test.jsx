import React from "react";
import { render, screen } from "@testing-library/react";
import WelcomePage from "./page";

jest.mock("@/app/login/GoogleSignInButton", () => {
  function MockGoogleSignInButton() {
    return <button>Sign in with Google</button>;
  }
  return MockGoogleSignInButton;
});

describe("WelcomePage", () => {
  it("renders the headline", () => {
    render(<WelcomePage />);
    expect(
      screen.getByRole("heading", { name: "Know what you have at home" }),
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
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
  });

  it("offers Google sign-in at the top and bottom of the page", () => {
    render(<WelcomePage />);
    expect(
      screen.getAllByRole("button", { name: "Sign in with Google" }),
    ).toHaveLength(2);
  });
});
