import { render, screen } from "@testing-library/react";
import LoginPage from "./page";

jest.mock("./GoogleSignInButton", () => {
  function MockGoogleSignInButton({ label = "Sign in with Google" }) {
    return <button>{label}</button>;
  }
  return MockGoogleSignInButton;
});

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

async function renderLogin(params = {}) {
  render(await LoginPage({ searchParams: Promise.resolve(params) }));
}

describe("LoginPage", () => {
  it("names the page with the Pantry wordmark and tagline", async () => {
    await renderLogin();
    expect(screen.getByRole("heading", { level: 1, name: "Pantry" })).toBeInTheDocument();
    expect(screen.getByText("Stock up before the rain.")).toBeInTheDocument();
  });

  it("offers Google sign-in", async () => {
    await renderLogin();
    expect(screen.getByRole("button", { name: "Sign in with Google" })).toBeInTheDocument();
  });

  it("links back to the public home page", async () => {
    await renderLogin();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/welcome");
  });

  it("shows no error normally", async () => {
    await renderLogin();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("explains a failed sign-in without echoing the message from the URL", async () => {
    await renderLogin({ error: "Call 0917 to unlock your account" });
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Sign-in didn't finish. Please try again.");
    expect(alert).not.toHaveTextContent("0917");
  });
});
