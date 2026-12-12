import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorState from "./ErrorState";

jest.mock("next/image", () => {
  function MockImage({ priority, ...props }) {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  }
  return MockImage;
});

const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mockRefresh }) }));

describe("ErrorState", () => {
  let consoleError;
  const originalEnv = process.env.NODE_ENV;

  beforeEach(() => {
    mockRefresh.mockClear();
    consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
    process.env.NODE_ENV = originalEnv;
  });

  it("shows sad Bitbit, an h1 title and a friendly description in an alert", () => {
    const { container } = render(
      <ErrorState title="Couldn't load your products" error={new Error("boom")} reset={jest.fn()} />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Couldn't load your products",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(/check your connection/i);
    expect(container.querySelector("img")).toHaveAttribute("src", "/mascot/bitbit-sad.webp");
  });

  it("logs the error", () => {
    const error = new Error("boom");
    render(<ErrorState error={error} reset={jest.fn()} />);
    expect(consoleError).toHaveBeenCalledWith(error);
  });

  it("refreshes server data and resets the boundary on Try again", async () => {
    const user = userEvent.setup();
    const reset = jest.fn();
    render(<ErrorState error={new Error("boom")} reset={reset} />);

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(mockRefresh).toHaveBeenCalledTimes(1);
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("shows the raw message outside production, to help debugging", () => {
    render(<ErrorState error={new Error("relation products does not exist")} reset={jest.fn()} />);
    expect(screen.getByText("relation products does not exist")).toBeInTheDocument();
  });

  it("hides the raw message in production but shows the digest", () => {
    process.env.NODE_ENV = "production";
    const error = Object.assign(new Error("secret table name"), { digest: "abc123" });
    render(<ErrorState error={error} reset={jest.fn()} />);

    expect(screen.queryByText("secret table name")).not.toBeInTheDocument();
    expect(screen.getByText("Error code: abc123")).toBeInTheDocument();
  });

  it("has no Try again button without a reset function", () => {
    render(<ErrorState />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
