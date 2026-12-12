import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FeedbackForm, { summarise } from "./FeedbackForm";
import { fileBugReport } from "@/app/qa/actions";

jest.mock("@/app/qa/actions", () => ({ fileBugReport: jest.fn() }));

jest.mock("next/image", () => {
  function MockImage({ priority, ...props }) {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  }
  return MockImage;
});

const sent = () => fileBugReport.mock.calls[0][0];

describe("summarise", () => {
  it("uses the first line, with spaces tidied", () => {
    expect(summarise("  The   list didn't update\nMore detail here")).toBe("The list didn't update");
  });

  it("cuts a long first line at 80 characters", () => {
    const title = summarise("a".repeat(120));
    expect(title).toHaveLength(80);
    expect(title.endsWith("…")).toBe(true);
  });
});

describe("FeedbackForm", () => {
  beforeEach(() => fileBugReport.mockReset());

  it("is one labelled box; Send waits for a message", async () => {
    const user = userEvent.setup();
    render(<FeedbackForm />);
    const box = screen.getByRole("textbox", { name: "What went wrong?" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    await user.type(box, "Hi");
    expect(send).toBeEnabled();
  });

  it("files the message with a title from its first line and the user agent", async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({ success: true, issueNumber: 7, issueUrl: "https://x" });
    render(<FeedbackForm />);

    await user.type(
      screen.getByRole("textbox", { name: "What went wrong?" }),
      "Rice count reset{Enter}It went back to 0",
    );
    await user.click(screen.getByRole("button", { name: "Send" }));

    expect(sent().get("title")).toBe("Rice count reset");
    expect(sent().get("description")).toBe("Rice count reset\nIt went back to 0");
    expect(sent().get("environment")).toBe(navigator.userAgent);
    expect(await screen.findByRole("status")).toHaveTextContent("Thanks for telling us");
    // No GitHub links or issue numbers for people using the app
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByText(/#7/)).not.toBeInTheDocument();
  });

  it("thanks the person when the problem is already known", async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({ duplicate: true, issueNumber: 3, issueUrl: "https://x" });
    render(<FeedbackForm />);

    await user.type(screen.getByRole("textbox"), "Same problem");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Thanks for telling us");
  });

  it("keeps the message and shows an alert when sending fails", async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({ error: "GITHUB_TOKEN not configured" });
    render(<FeedbackForm />);

    await user.type(screen.getByRole("textbox"), "Broken");
    await user.click(screen.getByRole("button", { name: "Send" }));

    const alert = await screen.findByRole("alert");
    // A plain message, not the server's internals
    expect(alert).toHaveTextContent("Couldn't send that");
    expect(alert).not.toHaveTextContent("GITHUB_TOKEN");
    expect(screen.getByRole("textbox")).toHaveValue("Broken");
  });

  it("recovers when the request throws", async () => {
    const user = userEvent.setup();
    fileBugReport.mockRejectedValue(new Error("offline"));
    render(<FeedbackForm />);

    await user.type(screen.getByRole("textbox"), "Broken");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("can send another after a message is sent", async () => {
    const user = userEvent.setup();
    fileBugReport.mockResolvedValue({ success: true, issueNumber: 1, issueUrl: "https://x" });
    render(<FeedbackForm />);

    await user.type(screen.getByRole("textbox"), "One");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await user.click(await screen.findByRole("button", { name: "Send another" }));
    expect(screen.getByRole("textbox", { name: "What went wrong?" })).toHaveValue("");
  });
});
