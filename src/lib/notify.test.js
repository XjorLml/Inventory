import { toast } from "sonner";
import BitbitMark from "@/components/mascot/BitbitMark";
import { notify } from "./notify";

jest.mock("sonner", () => {
  const toast = jest.fn();
  toast.success = jest.fn();
  toast.warning = jest.fn();
  toast.error = jest.fn();
  return { toast };
});

describe("notify", () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([
    ["success", "happy"],
    ["warning", "worried"],
    ["error", "sad"],
  ])("%s shows Bitbit's %s face", (kind, mood) => {
    notify[kind]("Saved");
    const [message, options] = toast[kind].mock.calls[0];
    expect(message).toBe("Saved");
    expect(options.icon.type).toBe(BitbitMark);
    expect(options.icon.props.mood).toBe(mood);
  });

  it("passes other options through, and lets a caller replace the icon", () => {
    notify.success("Product added", { description: "Rice", icon: null });
    expect(toast.success).toHaveBeenCalledWith("Product added", { description: "Rice", icon: null });
  });

  it("info is a plain toast", () => {
    notify.info("Refreshing…", { id: "refresh" });
    expect(toast).toHaveBeenCalledWith("Refreshing…", { id: "refresh" });
  });
});
