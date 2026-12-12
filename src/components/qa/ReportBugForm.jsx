"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { fileBugReport } from "@/app/qa/actions";
import { Bug, Check, Copy, ExternalLink } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const TONES = {
  success: { card: "border-success/30 bg-success-soft", icon: "bg-success/15 text-success", title: "text-success" },
  warning: { card: "border-warning/30 bg-warning-soft", icon: "bg-warning/15 text-warning", title: "text-warning" },
};

// The browser's user agent, read after hydration (the server has none)
const noSubscribe = () => () => {};
const useUserAgent = () =>
  useSyncExternalStore(noSubscribe, () => navigator.userAgent, () => "");

function ResultCard({ tone, icon: Icon, title, children, href, linkLabel, resetLabel, onReset }) {
  const t = TONES[tone];
  return (
    <div role="status" className={cn("rounded-card border p-6 text-center", t.card)}>
      <div className={cn("mx-auto mb-3 flex size-12 items-center justify-center rounded-full", t.icon)}>
        <Icon size={24} aria-hidden="true" />
      </div>
      <h3 className={cn("mb-1 text-lg font-semibold", t.title)}>{title}</h3>
      <p className="mb-4 text-sm">{children}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <a href={href} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>
          <ExternalLink aria-hidden="true" />
          {linkLabel}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Button variant="outline" onClick={onReset}>
          {resetLabel}
        </Button>
      </div>
    </div>
  );
}

function Label({ htmlFor, required, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
      {children}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-danger">
          *
        </span>
      )}
    </label>
  );
}

export default function ReportBugForm() {
  const [status, setStatus] = useState("idle"); // idle | loading | success | duplicate | error
  const [result, setResult] = useState(null);
  const userAgent = useUserAgent();
  const ids = useId();
  const id = (name) => `${ids}-${name}`;

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("loading");

    const form = e.currentTarget;
    const formData = new FormData(form);
    let res;
    try {
      res = await fileBugReport(formData);
    } catch {
      // Network or server failure: show the generic message, keep the form
      setStatus("error");
      setResult(null);
      return;
    }

    if (res.error) {
      setStatus("error");
      setResult(res);
    } else if (res.duplicate) {
      setStatus("duplicate");
      setResult(res);
    } else if (res.success) {
      setStatus("success");
      setResult(res);
      form.reset();
    }
  }

  function reset() {
    setStatus("idle");
    setResult(null);
  }

  if (status === "success") {
    return (
      <ResultCard
        tone="success"
        icon={Check}
        title="Bug filed"
        href={result.issueUrl}
        linkLabel="View on GitHub"
        resetLabel="Report another"
        onReset={reset}
      >
        Issue #{result.issueNumber} created. Thanks for the report.
      </ResultCard>
    );
  }

  if (status === "duplicate") {
    return (
      <ResultCard
        tone="warning"
        icon={Copy}
        title="Already reported"
        href={result.issueUrl}
        linkLabel="View existing issue"
        resetLabel="Report a different bug"
        onReset={reset}
      >
        This bug is already reported as issue #{result.issueNumber}.
      </ResultCard>
    );
  }

  const loading = status === "loading";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Fields marked <span className="text-danger">*</span> are required.
      </p>

      <div>
        <Label htmlFor={id("title")} required>
          Bug title
        </Label>
        <Input
          id={id("title")}
          name="title"
          required
          placeholder="e.g. Login form crashes on invalid email"
        />
      </div>

      <div>
        <Label htmlFor={id("description")} required>
          Description
        </Label>
        <Textarea
          id={id("description")}
          name="description"
          required
          rows={3}
          placeholder="What happened? What did you expect?"
        />
      </div>

      <div>
        <Label htmlFor={id("steps")}>Steps to reproduce</Label>
        <Textarea
          id={id("steps")}
          name="steps"
          rows={3}
          placeholder={"1. Go to ...\n2. Click on ...\n3. See error"}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
        <div>
          <Label htmlFor={id("expected")}>Expected</Label>
          <Input id={id("expected")} name="expected" placeholder="What should happen" />
        </div>
        <div>
          <Label htmlFor={id("actual")}>Actual</Label>
          <Input id={id("actual")} name="actual" placeholder="What actually happened" />
        </div>
      </div>

      <div>
        <Label htmlFor={id("environment")}>Environment</Label>
        <Input
          id={id("environment")}
          name="environment"
          defaultValue={userAgent}
          placeholder="Browser, OS, device"
        />
      </div>

      <div>
        <Label htmlFor={id("logs")}>Console logs or error messages</Label>
        <Textarea
          id={id("logs")}
          name="logs"
          rows={3}
          placeholder="Paste any relevant error messages or console output..."
          className="font-mono"
        />
      </div>

      <Button type="submit" size="lg" loading={loading} className="w-full">
        {loading ? (
          "Filing bug…"
        ) : (
          <>
            <Bug aria-hidden="true" />
            Report bug on GitHub
          </>
        )}
      </Button>

      {status === "error" && (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-danger/30 bg-danger-soft p-3 text-sm text-danger"
        >
          {result?.error || "Something went wrong. Try again."}
        </div>
      )}
    </form>
  );
}
