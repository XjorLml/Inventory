import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Switch } from "./switch";

describe("Switch", () => {
  it("is a labelled switch that reports its state", async () => {
    const user = userEvent.setup();
    const onCheckedChange = jest.fn();
    render(
      <>
        <label htmlFor="weather">Use my location</label>
        <Switch id="weather" checked={false} onCheckedChange={onCheckedChange} />
      </>,
    );

    const toggle = screen.getByRole("switch", { name: "Use my location" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toHaveAttribute("data-state", "unchecked");

    await user.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("toggles from the keyboard and from its label", async () => {
    const user = userEvent.setup();
    const onCheckedChange = jest.fn();
    render(
      <>
        <label htmlFor="weather">Use my location</label>
        <Switch id="weather" checked onCheckedChange={onCheckedChange} />
      </>,
    );

    const toggle = screen.getByRole("switch", { name: "Use my location" });
    expect(toggle).toHaveAttribute("aria-checked", "true");

    toggle.focus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);

    await user.click(screen.getByText("Use my location"));
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
  });

  it("can be disabled", () => {
    render(<Switch aria-label="Use my location" disabled />);
    expect(screen.getByRole("switch", { name: "Use my location" })).toBeDisabled();
  });
});
