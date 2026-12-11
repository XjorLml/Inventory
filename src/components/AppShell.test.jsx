import React from "react";
import { render, screen } from "@testing-library/react";
import AppShell from "./AppShell";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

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

    expect(
      screen.getByRole("heading", { level: 1, name: "📦 Inventory" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("user-button")).toBeInTheDocument();
    expect(screen.getByRole("main")).toContainElement(
      screen.getByText("Page content"),
    );
    expect(screen.getByTestId("bottom-nav")).toBeInTheDocument();
  });

  it("renders the welcome page on its own, without the app chrome", () => {
    usePathname.mockReturnValue("/welcome");
    const { container } = render(
      <AppShell>
        <p>Welcome content</p>
      </AppShell>,
    );

    expect(container.innerHTML).toBe("<p>Welcome content</p>");
    expect(screen.queryByTestId("bottom-nav")).not.toBeInTheDocument();
    expect(screen.queryByTestId("user-button")).not.toBeInTheDocument();
  });
});
