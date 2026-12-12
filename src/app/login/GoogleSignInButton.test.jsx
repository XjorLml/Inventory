import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GoogleSignInButton from "./GoogleSignInButton";

const mockSignInWithOAuth = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock("@supabase/ssr", () => ({
  createBrowserClient: () => ({ auth: { signInWithOAuth: mockSignInWithOAuth } }),
}));

jest.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

describe("GoogleSignInButton", () => {
  beforeEach(() => {
    mockSignInWithOAuth.mockReset().mockResolvedValue({});
    mockSearchParams = new URLSearchParams();
  });

  it("goes to Google and comes back through the auth callback to the stock list", async () => {
    const user = userEvent.setup();
    render(<GoogleSignInButton />);

    await user.click(screen.getByRole("button", { name: "Sign in with Google" }));

    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "http://localhost/auth/callback?redirect=%2F" },
    });
  });

  it("returns to the page that asked for sign-in", async () => {
    const user = userEvent.setup();
    mockSearchParams = new URLSearchParams("redirect=/shopping-list");
    render(<GoogleSignInButton />);

    await user.click(screen.getByRole("button", { name: "Sign in with Google" }));

    expect(mockSignInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "http://localhost/auth/callback?redirect=%2Fshopping-list" },
    });
  });

  it("is a plain button that never submits a form", () => {
    render(<GoogleSignInButton />);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("uses Google's white button with the G logo by default", () => {
    render(<GoogleSignInButton />);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("bg-white", "min-h-12");
    expect(button.querySelector("svg")).toBeInTheDocument();
  });

  it("can be a plain text outline for a top bar, keeping its full name for screen readers", () => {
    render(
      <GoogleSignInButton
        variant="outline"
        label={
          <>
            Sign in<span className="sr-only"> with Google</span>
          </>
        }
        className="border-white/20"
      />,
    );
    const button = screen.getByRole("button", { name: "Sign in with Google" });
    expect(button).toHaveClass("border-white/20", "min-h-11");
    expect(button).not.toHaveClass("bg-white");
    expect(button).not.toHaveClass("border-border");
    expect(button.querySelector("svg")).not.toBeInTheDocument();
  });
});
