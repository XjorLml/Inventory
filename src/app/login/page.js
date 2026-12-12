import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import GoogleSignInButton from "./GoogleSignInButton";
import Bitbit from "@/components/mascot/Bitbit";
import Wordmark from "@/components/brand/Wordmark";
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

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pb-[max(4rem,env(safe-area-inset-bottom))] text-center">
        <Bitbit pose="wave" size="lg" alt="" priority />

        <div className="space-y-3">
          <h1>
            <Wordmark className="text-5xl" />
          </h1>
          <p className="text-lg text-muted-foreground">Stock up before the rain.</p>
        </div>

        {error && (
          <p
            role="alert"
            className="max-w-xs rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            Sign-in didn&apos;t finish. Please try again.
          </p>
        )}

        <div className="flex flex-col items-center gap-3">
          <Suspense fallback={null}>
            <GoogleSignInButton className="shadow-raised" />
          </Suspense>
          <p className="text-xs text-muted-foreground">
            No new password, just your Google account.
          </p>
        </div>
      </main>
    </RainyNight>
  );
}
