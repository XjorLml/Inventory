import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "./ThemeProvider";
import ThemeMenu from "./ThemeMenu";
import { THEME_STORAGE_KEY } from "./theme";

const originalMatchMedia = window.matchMedia;
function systemPrefersDark(dark) {
  window.matchMedia = (query) => ({
    matches: query.includes("dark") ? dark : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

function renderMenu() {
  return render(
    <ThemeProvider>
      <ThemeMenu />
    </ThemeProvider>,
  );
}

const trigger = () => screen.getByRole("button", { name: /^Theme/ });
const option = (name) => screen.getByRole("menuitemradio", { name });

describe("ThemeMenu", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.className = "";
    window.history.replaceState(null, "", "/welcome");
    systemPrefersDark(false);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("shows the current choice on its button, System at first", () => {
    renderMenu();
    expect(trigger()).toHaveAccessibleName("Theme: System");
    expect(trigger()).toHaveAttribute("title", "Theme: System");
    expect(trigger()).toHaveAttribute("aria-haspopup", "menu");
  });

  it("offers Light, Dark and System, with the current one checked", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    renderMenu();

    await user.click(trigger());

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitemradio").map((item) => item.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
    expect(option("Dark")).toHaveAttribute("aria-checked", "true");
    expect(option("Light")).toHaveAttribute("aria-checked", "false");
  });

  it("saves the choice like Settings does, and closes", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(trigger());
    await user.click(option("Dark"));

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger()).toHaveAccessibleName("Theme: Dark");
  });

  it("can go back to following the system", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    systemPrefersDark(true);
    renderMenu();
    expect(document.documentElement).not.toHaveClass("dark");

    await user.click(trigger());
    await user.click(option("System"));

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
    expect(document.documentElement).toHaveClass("dark");
    expect(trigger()).toHaveAccessibleName("Theme: System");
  });

  it("works from the keyboard", async () => {
    const user = userEvent.setup();
    renderMenu();

    trigger().focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    // Opening from the keyboard lands on the first choice
    expect(option("Light")).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(option("Dark")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(trigger()).toHaveFocus(); // back where it started
  });

  it("closes on Escape without changing anything", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(trigger());
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("has a neutral label before the choice is known", () => {
    // No provider: what the server renders
    render(<ThemeMenu />);
    expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
  });
});
