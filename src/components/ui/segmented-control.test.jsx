import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedControl } from "./segmented-control";

const OPTIONS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

function Controlled({ initial = "a", onChange = () => {} }) {
  const [value, setValue] = useState(initial);
  return (
    <SegmentedControl
      label="Letters"
      options={OPTIONS}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

describe("SegmentedControl", () => {
  it("renders a labelled radio group with one radio per option", () => {
    render(<Controlled />);
    expect(screen.getByRole("radiogroup", { name: "Letters" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("marks only the selected option as checked", () => {
    render(<Controlled initial="b" />);
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("aria-checked", "false");
  });

  it("calls onChange when an option is clicked", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Controlled onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "Gamma" }));

    expect(onChange).toHaveBeenCalledWith("c");
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("aria-checked", "true");
  });

  it("uses a roving tab stop on the selected option", () => {
    render(<Controlled initial="b" />);
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("tabindex", "-1");
  });

  it("puts the tab stop on the first option when nothing is selected", () => {
    render(
      <SegmentedControl label="Letters" options={OPTIONS} value={null} onChange={() => {}} />,
    );
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("tabindex", "0");
  });

  it("moves selection and focus with arrow keys, wrapping at the ends", async () => {
    const user = userEvent.setup();
    render(<Controlled initial="a" />);

    await user.tab();
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("aria-checked", "true");

    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("aria-checked", "true");
  });

  it("renders option icons hidden from assistive tech", () => {
    const Icon = (props) => <svg data-testid="icon" {...props} />;
    render(
      <SegmentedControl
        label="Letters"
        options={[{ value: "a", label: "Alpha", icon: Icon }]}
        value="a"
        onChange={() => {}}
      />,
    );
    expect(screen.getByTestId("icon")).toHaveAttribute("aria-hidden", "true");
  });
});
