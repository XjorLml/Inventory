import { render } from "@testing-library/react";
import AppToaster, { TOAST_ICONS } from "./AppToaster";

const mockToaster = jest.fn(() => null);
jest.mock("sonner", () => ({ Toaster: (props) => mockToaster(props) }));
jest.mock("./ThemeProvider", () => ({ useTheme: () => ({ resolvedTheme: "dark" }) }));

describe("AppToaster", () => {
  it("follows the theme and replaces sonner's icons with ours", () => {
    render(<AppToaster />);
    const props = mockToaster.mock.calls[0][0];
    expect(props.theme).toBe("dark");
    expect(props.icons).toBe(TOAST_ICONS);
  });

  it.each([
    ["success", "circle-check", "text-success"],
    ["info", "info", "text-rain"],
    ["warning", "triangle-alert", "text-warning"],
    ["error", "circle-x", "text-danger"],
  ])("shows %s with Lucide's %s icon in %s", (kind, icon, colour) => {
    const { container } = render(TOAST_ICONS[kind]);
    const svg = container.querySelector("svg");
    expect(svg).toHaveClass("lucide", `lucide-${icon}`, colour);
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });
});
