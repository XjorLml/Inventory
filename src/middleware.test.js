/**
 * @jest-environment node
 */
import { config, middleware } from "./middleware";
import { updateSession } from "@/lib/supabase/middleware";

jest.mock("@/lib/supabase/middleware", () => ({
  updateSession: jest.fn(),
}));

const ORIGIN = "https://inventory.example";
const passThrough = new Response(null, { status: 200 });

function visit(pathname, user = null) {
  updateSession.mockResolvedValue({ user, response: passThrough });
  const url = `${ORIGIN}${pathname}`;
  return middleware({ url, nextUrl: new URL(url) });
}

describe("middleware", () => {
  const signedIn = { id: "user-1" };

  it("sends signed-out visitors on / to the public home page", async () => {
    const res = await visit("/");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/welcome`);
  });

  it("lets signed-out visitors view the public home page", async () => {
    expect(await visit("/welcome")).toBe(passThrough);
  });

  it("sends signed-in users on the public home page to the dashboard", async () => {
    const res = await visit("/welcome", signedIn);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/`);
  });

  it("shows the dashboard to signed-in users on /", async () => {
    expect(await visit("/", signedIn)).toBe(passThrough);
  });

  it("still sends signed-out visitors on protected pages to login", async () => {
    const res = await visit("/shopping-list");
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(
      `${ORIGIN}/login?redirect=%2Fshopping-list`,
    );
  });

  it("still sends signed-in users on /login to the dashboard", async () => {
    const res = await visit("/login", signedIn);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/`);
  });

  describe("matcher", () => {
    // Next matches the whole pathname against the pattern
    const runsOn = (path) => new RegExp(`^${config.matcher[0]}$`).test(path);

    it.each(["/", "/welcome", "/login", "/settings", "/dev/preview"])(
      "runs on the page %s",
      (path) => expect(runsOn(path)).toBe(true),
    );

    it.each([
      "/mascot/bitbit-happy.webp",
      "/icons/icon-192x192.png",
      "/manifest.json",
      "/favicon.ico",
      "/_next/static/chunk.js",
      "/api/assistant",
    ])("skips the static file or API route %s", (path) => expect(runsOn(path)).toBe(false));
  });

  describe("dev design preview", () => {
    const originalEnv = process.env.NODE_ENV;
    afterEach(() => {
      process.env.NODE_ENV = originalEnv;
    });

    it("lets signed-out visitors see /dev/preview outside production", async () => {
      process.env.NODE_ENV = "development";
      expect(await visit("/dev/preview")).toBe(passThrough);
    });

    it("protects /dev/preview like any other page in production", async () => {
      process.env.NODE_ENV = "production";
      const res = await visit("/dev/preview");
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe(
        `${ORIGIN}/login?redirect=%2Fdev%2Fpreview`,
      );
    });

    it("does not open up other paths that merely start with /dev", async () => {
      process.env.NODE_ENV = "development";
      const res = await visit("/devices");
      expect(res.status).toBe(302);
    });
  });
});
