import React from "react";
import { render, screen } from "@testing-library/react";
import AppShell from "./AppShell";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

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

jest.mock("@/components/UserButton", () => {
  function MockUserButton() {
    return <div data-testid="user-button" />;
  }
  return MockUserButton;
});

jest.mock("@/components/BottomNav", () => {
  function MockBottomNav() {
    return <nav data-testid="bottom-nav" />;
  }
  return MockBottomNav;
});

import { usePathname } from "next/navigation";

describe("AppShell", () => {
  it("wraps app pages in the header, content column and bottom nav", () => {
    usePathname.mockReturnValue("/");
    render(
      <AppShell>
        <p>Page content</p>
      </AppShell>,
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByTestId("user-button")).toBeInTheDocument();
    expect(screen.getByRole("main")).toContainElement(
      screen.getByText("Page content"),
    );
    expect(screen.getByTestId("bottom-nav")).toBeInTheDocument();
  });

  it("shows the Pantry logo as a link home", () => {
    usePathname.mockReturnValue("/settings");
    render(
      <AppShell>
        <p>Settings</p>
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Pantry" })).toHaveAttribute("href", "/");
  });

  it.each(["/welcome", "/login", "/auth/callback"])(
    "renders %s on its own, without the app chrome",
    (path) => {
      usePathname.mockReturnValue(path);
      const { container } = render(
        <AppShell>
          <p>Full-screen content</p>
        </AppShell>,
      );

      expect(container.innerHTML).toBe("<p>Full-screen content</p>");
      expect(screen.queryByTestId("bottom-nav")).not.toBeInTheDocument();
      expect(screen.queryByTestId("user-button")).not.toBeInTheDocument();
    },
  );
});
