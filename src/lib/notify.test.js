import { toast } from "sonner";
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

  it.each(["success", "warning", "error"])("%s passes its arguments to sonner's toast.%s", (kind) => {
    notify[kind]("Saved");
    expect(toast[kind]).toHaveBeenCalledWith("Saved");

    notify[kind]("Product added", { description: "Rice" });
    expect(toast[kind]).toHaveBeenLastCalledWith("Product added", { description: "Rice" });
  });

  it("info is a plain toast", () => {
    notify.info("Refreshing…", { id: "refresh" });
    expect(toast).toHaveBeenCalledWith("Refreshing…", { id: "refresh" });
  });
});
