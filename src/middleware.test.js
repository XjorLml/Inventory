/**
 * @jest-environment node
 */
import { middleware } from "./middleware";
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
});
