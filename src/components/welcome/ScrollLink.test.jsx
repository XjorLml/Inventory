import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ScrollLink from "./ScrollLink";

function Page() {
  return (
    <>
      <ScrollLink href="#kit">See how it works</ScrollLink>
      <section id="kit" tabIndex={-1}>
        Your typhoon kit
      </section>
    </>
  );
}

const realMatchMedia = window.matchMedia;
const reducedMotion = (matches) => {
  window.matchMedia = (query) => ({ ...realMatchMedia(query), matches });
};

describe("ScrollLink", () => {
  let scrollIntoView;

  beforeEach(() => {
    // jsdom doesn't scroll
    scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    window.history.replaceState(null, "", "/welcome");
  });

  afterEach(() => {
    delete Element.prototype.scrollIntoView;
    window.matchMedia = realMatchMedia;
  });

  it("is a plain link to the section, for no-JavaScript and new tabs", () => {
    render(<Page />);
    expect(screen.getByRole("link", { name: "See how it works" })).toHaveAttribute("href", "#kit");
  });

  it("glides to the section, updates the address and moves focus there", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.click(screen.getByRole("link", { name: "See how it works" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById("kit"));
    expect(window.location.hash).toBe("#kit");
    expect(document.getElementById("kit")).toHaveFocus();
  });

  it("works from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Page />);

    await user.tab();
    await user.keyboard("{Enter}");

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(document.getElementById("kit")).toHaveFocus();
  });

  it("jumps instead for people who prefer reduced motion", async () => {
    const user = userEvent.setup();
    reducedMotion(true);
    render(<Page />);

    await user.click(screen.getByRole("link", { name: "See how it works" }));

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
  });

  it("doesn't add a history entry when the address already has the hash", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/welcome#kit");
    const pushState = jest.spyOn(window.history, "pushState");
    render(<Page />);

    await user.click(screen.getByRole("link", { name: "See how it works" }));

    expect(scrollIntoView).toHaveBeenCalled();
    expect(pushState).not.toHaveBeenCalled();
    pushState.mockRestore();
  });

  it("leaves a modified click (new tab or window) to the browser", () => {
    render(<Page />);
    const link = screen.getByRole("link", { name: "See how it works" });

    for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
      expect(fireEvent.click(link, { [modifier]: true })).toBe(true); // not prevented
    }
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("falls back to the plain link when the section isn't there", () => {
    render(<ScrollLink href="#missing">Somewhere</ScrollLink>);
    expect(fireEvent.click(screen.getByRole("link", { name: "Somewhere" }))).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("still calls an onClick it's given", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <>
        <ScrollLink href="#kit" onClick={onClick}>
          See how it works
        </ScrollLink>
        <section id="kit" tabIndex={-1} />
      </>,
    );

    await user.click(screen.getByRole("link", { name: "See how it works" }));
    expect(onClick).toHaveBeenCalled();
    expect(scrollIntoView).toHaveBeenCalled();
  });
});
