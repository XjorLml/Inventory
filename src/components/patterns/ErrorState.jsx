"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Bitbit from "@/components/mascot/Bitbit";
import { Button } from "@/components/ui/button";

/**
 * The screen an error boundary (error.tsx) shows: sad Bitbit, what failed,
 * and a way to try again.
 *
 * Raw error messages stay out of the UI in production (they can be technical
 * or leak details); the digest is shown so a report can be matched to the
 * server log. In development the message is shown to help debugging.
 */
export default function ErrorState({
  title = "Something went wrong",
  description = "Bitbit couldn't load this. Check your connection and try again.",
  error,
  reset,
  titleAs: Title = "h1",
}) {
  const router = useRouter();
  const isDev = process.env.NODE_ENV !== "production";
  const [retrying, startTransition] = useTransition();

  useEffect(() => {
    if (error) console.error(error);
  }, [error]);

  // Server data failures need a fresh server render as well as a reset
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset?.();
    });

  return (
    <div className="flex flex-col items-center px-6 pt-8 pb-14 text-center">
      <Bitbit mood="sad" size="md" alt="" />
      <div role="alert" className="mt-4">
        <Title className="text-xl leading-tight font-semibold">{title}</Title>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-muted-foreground">{description}</p>
      </div>
      {isDev && error?.message && (
        <p className="mt-3 max-w-sm font-mono text-xs break-words text-muted-foreground">
          {error.message}
        </p>
      )}
      {!isDev && error?.digest && (
        <p className="mt-3 text-xs text-muted-foreground">Error code: {error.digest}</p>
      )}
      {reset && (
        <Button className="mt-6" onClick={retry} loading={retrying}>
          Try again
        </Button>
      )}
    </div>
  );
}
