import React from "react";
import { render, screen } from "@testing-library/react";
import BottomNav from "./BottomNav";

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

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

import { usePathname } from "next/navigation";

describe("BottomNav", () => {
  beforeEach(() => {
    usePathname.mockClear();
  });

  it("renders all navigation links", () => {
    usePathname.mockReturnValue("/");
    render(<BottomNav />);

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Shopping")).toBeInTheDocument();
    expect(screen.getByText("AI")).toBeInTheDocument();
    expect(screen.getByText("Settings")).toBeInTheDocument();
  });

  it("renders icon svgs for each link", () => {
    usePathname.mockReturnValue("/");
    render(<BottomNav />);

    const nav = document.querySelector("nav");
    const svgs = nav.querySelectorAll("svg");
    expect(svgs.length).toBe(4);
  });

  it("marks assistant link as active when on assistant page", () => {
    usePathname.mockReturnValue("/assistant");
    render(<BottomNav />);

    const assistantLink = screen.getByText("AI").closest("a");
    expect(assistantLink).toHaveAttribute("aria-current", "page");
  });

  it("marks home link as active when on home page", () => {
    usePathname.mockReturnValue("/");
    render(<BottomNav />);

    const homeLink = screen.getByText("Home").closest("a");
    expect(homeLink).toHaveAttribute("aria-current", "page");
  });

  it("marks shopping link as active when on shopping list page", () => {
    usePathname.mockReturnValue("/shopping-list");
    render(<BottomNav />);

    const shoppingLink = screen.getByText("Shopping").closest("a");
    expect(shoppingLink).toHaveAttribute("aria-current", "page");
  });

  it("marks shopping link as active when on shopping item detail page", () => {
    usePathname.mockReturnValue("/shopping-list/item/1");
    render(<BottomNav />);

    const shoppingLink = screen.getByText("Shopping").closest("a");
    expect(shoppingLink).toHaveAttribute("aria-current", "page");
  });

  it("marks settings link as active when on settings page", () => {
    usePathname.mockReturnValue("/settings");
    render(<BottomNav />);

    const settingsLink = screen.getByText("Settings").closest("a");
    expect(settingsLink).toHaveAttribute("aria-current", "page");
  });

  it("marks settings link as active when on products settings page", () => {
    usePathname.mockReturnValue("/settings/products");
    render(<BottomNav />);

    const settingsLink = screen.getByText("Settings").closest("a");
    expect(settingsLink).toHaveAttribute("aria-current", "page");
  });

  it("marks links as inactive when not on that page", () => {
    usePathname.mockReturnValue("/shopping-list");
    render(<BottomNav />);

    const homeLink = screen.getByText("Home").closest("a");
    const settingsLink = screen.getByText("Settings").closest("a");

    expect(homeLink).not.toHaveAttribute("aria-current");
    expect(homeLink).toHaveClass("text-muted-foreground");
    expect(settingsLink).not.toHaveAttribute("aria-current");
    expect(settingsLink).toHaveClass("text-muted-foreground");
  });

  it("renders correct hrefs for each link", () => {
    usePathname.mockReturnValue("/");
    render(<BottomNav />);

    const homeLink = screen.getByText("Home").closest("a");
    const shoppingLink = screen.getByText("Shopping").closest("a");
    const assistantLink = screen.getByText("AI").closest("a");
    const settingsLink = screen.getByText("Settings").closest("a");

    expect(homeLink).toHaveAttribute("href", "/");
    expect(shoppingLink).toHaveAttribute("href", "/shopping-list");
    expect(assistantLink).toHaveAttribute("href", "/assistant");
    expect(settingsLink).toHaveAttribute("href", "/settings");
  });

  it.each(["/welcome", "/login"])(
    "renders nothing on the public page %s",
    (path) => {
      usePathname.mockReturnValue(path);
      const { container } = render(<BottomNav />);

      expect(container).toBeEmptyDOMElement();
    },
  );

  it("is a labelled navigation landmark", () => {
    usePathname.mockReturnValue("/");
    render(<BottomNav />);

    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  });

  it.each([
    ["/products", "Settings"],
    ["/categories", "Settings"],
    ["/units", "Settings"],
    ["/low-stocks", "Home"],
  ])("highlights the tab a page belongs to: %s -> %s", (path, label) => {
    usePathname.mockReturnValue(path);
    render(<BottomNav />);

    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(label);
  });

  it("does not treat a path that only starts with the same letters as a match", () => {
    usePathname.mockReturnValue("/settings-old");
    render(<BottomNav />);

    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument();
  });

  it("slides the indicator under the current tab", () => {
    usePathname.mockReturnValue("/assistant");
    render(<BottomNav />);

    // AI is the third tab
    expect(screen.getByTestId("nav-indicator")).toHaveStyle({ transform: "translateX(200%)" });
  });

  it("hides the indicator when no tab matches", () => {
    usePathname.mockReturnValue("/qa");
    render(<BottomNav />);

    expect(screen.queryByTestId("nav-indicator")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument();
  });
});
