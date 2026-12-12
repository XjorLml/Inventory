import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request) {
  const { user, response } = await updateSession(request);

  const { pathname } = request.nextUrl;

  const publicPaths = ["/welcome", "/login", "/auth/callback", "/api/health"];
  // The design preview uses fixture data only, and 404s in production anyway
  const isDevPreview =
    process.env.NODE_ENV !== "production" &&
    (pathname === "/dev" || pathname.startsWith("/dev/"));
  const isPublic = isDevPreview || publicPaths.some((p) => pathname.startsWith(p));

  // Signed-out visitors to the root see the public home page, not the login screen
  if (!user && pathname === "/") {
    return Response.redirect(new URL("/welcome", request.url));
  }

  if (!user && !isPublic) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return Response.redirect(loginUrl);
  }

  if (user && (pathname === "/login" || pathname === "/welcome")) {
    return Response.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  // Static files are skipped, so signed-out visitors (welcome, login) can
  // load icons and Bitbit's artwork
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|workbox-|icons/|mascot/|api/).*)",
  ],
};
