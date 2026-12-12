"use client";

import { useId, useState } from "react";
import { Send } from "lucide-react";
import { fileBugReport } from "@/app/qa/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Bitbit from "@/components/mascot/Bitbit";
import { useUserAgent } from "@/hooks/useUserAgent";

const TITLE_MAX = 80;

/** A short title from the message: its first line, cut at TITLE_MAX characters. */
export function summarise(message) {
  const firstLine = message.trim().split("\n")[0].replace(/\s+/g, " ");
  return firstLine.length > TITLE_MAX ? `${firstLine.slice(0, TITLE_MAX - 1).trimEnd()}…` : firstLine;
}

/**
 * "Report a problem" for everyone using the app: one box, no GitHub
 * vocabulary. It files through the same server action as the QA form
 * (fileBugReport), with the first line as the title and the browser's
 * user agent attached.
 */
export default function FeedbackForm() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [message, setMessage] = useState("");
  const userAgent = useUserAgent();
  const id = useId();

  async function handleSubmit(e) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;

    setStatus("sending");
    const formData = new FormData();
    formData.set("title", summarise(text));
    formData.set("description", text);
    if (userAgent) formData.set("environment", userAgent);

    let res;
    try {
      res = await fileBugReport(formData);
    } catch {
      res = null;
    }
    // A duplicate is good news for the person reporting: it's already known
    if (res?.success || res?.duplicate) {
      setStatus("sent");
      setMessage("");
    } else {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-center py-2 text-center">
        <Bitbit mood="happy" size="sm" alt="" />
        <h3 className="mt-3 text-lg font-semibold">Thanks for telling us</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your message was sent.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => setStatus("idle")}>
          Send another
        </Button>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor={id} className="text-sm font-medium">
        What went wrong?
      </label>
      <Textarea
        id={id}
        name="message"
        required
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="For example: the shopping list didn't update after I added rice."
      />
      <Button type="submit" loading={sending} disabled={!message.trim()} className="w-full">
        {sending ? (
          "Sending…"
        ) : (
          <>
            <Send aria-hidden="true" />
            Send
          </>
        )}
      </Button>
      {status === "error" && (
        <p
          role="alert"
          className="rounded-[var(--radius-control)] border border-danger/30 bg-danger-soft p-3 text-sm text-danger"
        >
          Couldn&apos;t send that. Check your connection and try again.
        </p>
      )}
    </form>
  );
}
