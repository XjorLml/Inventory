import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, useTheme } from "./ThemeProvider";
import ThemeToggle from "./ThemeToggle";
import { THEME_COLORS, THEME_STORAGE_KEY, readStoredTheme, resolveTheme } from "./theme";

// A matchMedia whose "prefers dark" answer the test can flip
function mockSystemTheme(initiallyDark) {
  let dark = initiallyDark;
  const listeners = new Set();
  window.matchMedia = jest.fn((query) => ({
    get matches() {
      return query.includes("dark") ? dark : false;
    },
    media: query,
    addEventListener: (_type, cb) => listeners.add(cb),
    removeEventListener: (_type, cb) => listeners.delete(cb),
  }));
  return {
    setDark(next) {
      dark = next;
      act(() => listeners.forEach((cb) => cb()));
    },
  };
}

function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <p data-testid="theme">{theme}</p>
      <p data-testid="resolved">{resolvedTheme}</p>
      <button onClick={() => setTheme("dark")}>dark</button>
      <button onClick={() => setTheme("light")}>light</button>
      <button onClick={() => setTheme("system")}>system</button>
    </div>
  );
}

const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  document.documentElement.className = "";
  document.documentElement.style.colorScheme = "";
  document.head.innerHTML =
    '<meta name="theme-color" media="(prefers-color-scheme: light)" content="#000">' +
    '<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#000">';
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("theme helpers", () => {
  it("resolves system to the OS preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("reads the saved choice and ignores junk", () => {
    expect(readStoredTheme()).toBe("system");
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(readStoredTheme()).toBe("dark");
    window.localStorage.setItem(THEME_STORAGE_KEY, "purple");
    expect(readStoredTheme()).toBe("system");
  });

  it("lets a ?theme= query override the saved choice", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    window.history.replaceState(null, "", "/?theme=dark");
    expect(readStoredTheme()).toBe("dark");
  });
});

describe("ThemeProvider", () => {
  it("follows the system theme by default", () => {
    mockSystemTheme(false);
    render(<ThemeProvider><Probe /></ThemeProvider>);

    expect(screen.getByTestId("theme")).toHaveTextContent("system");
    expect(screen.getByTestId("resolved")).toHaveTextContent("light");
    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("light");
  });

  it("switches to dark when the system does", () => {
    const system = mockSystemTheme(false);
    render(<ThemeProvider><Probe /></ThemeProvider>);

    system.setDark(true);

    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("saves an explicit choice and applies it", async () => {
    const user = userEvent.setup();
    mockSystemTheme(false);
    render(<ThemeProvider><Probe /></ThemeProvider>);

    await user.click(screen.getByRole("button", { name: "dark" }));

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(screen.getByTestId("theme")).toHaveTextContent("dark");
    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("ignores the system once a theme is chosen", async () => {
    const user = userEvent.setup();
    const system = mockSystemTheme(false);
    render(<ThemeProvider><Probe /></ThemeProvider>);

    await user.click(screen.getByRole("button", { name: "light" }));
    system.setDark(true);

    expect(screen.getByTestId("resolved")).toHaveTextContent("light");
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("updates the browser theme-color", async () => {
    const user = userEvent.setup();
    mockSystemTheme(false);
    render(<ThemeProvider><Probe /></ThemeProvider>);

    await user.click(screen.getByRole("button", { name: "dark" }));

    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      expect(meta).toHaveAttribute("content", THEME_COLORS.dark);
    });
  });

  it("drops a ?theme= override when the user picks a theme", async () => {
    const user = userEvent.setup();
    mockSystemTheme(false);
    window.history.replaceState(null, "", "/settings?theme=dark&tab=units");
    render(<ThemeProvider><Probe /></ThemeProvider>);
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");

    await user.click(screen.getByRole("button", { name: "light" }));

    expect(window.location.search).toBe("?tab=units");
    expect(screen.getByTestId("resolved")).toHaveTextContent("light");
  });
});

describe("ThemeToggle", () => {
  it("shows the current choice as a radio group", () => {
    mockSystemTheme(false);
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "System" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "false");
  });

  it("switches theme on click", async () => {
    const user = userEvent.setup();
    mockSystemTheme(false);
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);

    await user.click(screen.getByRole("radio", { name: "Dark" }));

    expect(screen.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement).toHaveClass("dark");
  });
});
