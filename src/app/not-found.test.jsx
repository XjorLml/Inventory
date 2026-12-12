import { render, screen } from "@testing-library/react";
import NotFound, { metadata } from "./not-found";

jest.mock("next/image", () => {
  function MockImage({ priority, ...props }) {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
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

describe("NotFound", () => {
  it("explains the page is missing and links back to the stock list", () => {
    render(<NotFound />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("This page wandered off");
    expect(screen.getByRole("link", { name: "Back to stock list" })).toHaveAttribute("href", "/");
  });

  it("titles the tab", () => {
    expect(metadata.title).toBe("Page not found");
  });
});
