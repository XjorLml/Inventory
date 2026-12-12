import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import GoogleSignInButton from "./GoogleSignInButton";
import Logo from "@/components/brand/Logo";
import RainyNight from "@/components/brand/RainyNight";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }) {
  // The auth callback sends people back here with ?error= when sign-in fails.
  // The message itself isn't shown: it comes from the URL, so anyone could write it.
  const { error } = await searchParams;

  return (
    <RainyNight>
      <div className="px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link
          href="/welcome"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Home
        </Link>
      </div>

      {/* People land here after signing out, after a failed sign-in, or from a
          page that needs an account, so it's one small card, not a hero. */}
      <main className="flex flex-1 items-center justify-center px-4 pt-6 pb-[max(4rem,env(safe-area-inset-bottom))]">
        <div className="w-full max-w-sm rounded-[var(--radius-card)] border border-white/10 bg-card/90 p-6 shadow-overlay backdrop-blur-md sm:p-8">
          <Logo markSize={36} wordmarkClassName="text-[1.75rem]" />

          <h1 className="mt-6 text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Sign in to see your stock list.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              Sign-in didn&apos;t finish. Please try again.
            </p>
          )}

          <Suspense fallback={<div aria-hidden="true" className="mt-6 min-h-12" />}>
            <GoogleSignInButton className="mt-6 w-full justify-center" />
          </Suspense>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            No new password, just your Google account.
          </p>
        </div>
      </main>
    </RainyNight>
  );
}
