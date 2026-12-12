"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Bitbit from "@/components/mascot/Bitbit";
import Image from "next/image";
import {
  Send,
  Square,
  RotateCcw,
  ArrowDown,
  ChefHat,
  ShoppingCart,
  TriangleAlert,
  Umbrella,
} from "lucide-react";

const SUGGESTIONS = [
  {
    Icon: ChefHat,
    label: "What can I cook?",
    prompt: "What can I cook with what I have right now?",
  },
  {
    Icon: ShoppingCart,
    label: "What should I buy?",
    prompt: "Based on my pantry and what's running low, what should I buy next?",
  },
  {
    Icon: TriangleAlert,
    label: "Running low",
    prompt: "Which items are running low and need restocking?",
  },
  {
    Icon: Umbrella,
    label: "Am I ready for the rains?",
    prompt:
      "Is my pantry ready for the rainy season? Check my emergency supplies and tell me what to stock up on before the habagat.",
  },
];

const SCROLL_THRESHOLD = 80;

export default function AssistantClient({ initialMessages = [] } = {}) {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [nearBottom, setNearBottom] = useState(true);

  const abortRef = useRef(null);
  const scrollRef = useRef(null);
  const textareaRef = useRef(null);
  const endRef = useRef(null);

  const hasMessages = messages.length > 0;

  // Auto-scroll only while the user is already near the bottom,
  // so reading history isn't interrupted by new tokens.
  useEffect(() => {
    if (nearBottom) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, streaming, nearBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setNearBottom(
      el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_THRESHOLD,
    );
  }, []);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    setNearBottom(true);
  }, []);

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setInput("");
    setNearBottom(true);
  }, []);

  const send = useCallback(
    async (rawText) => {
      const question = (typeof rawText === "string" ? rawText : input).trim();
      if (!question || streaming) return;

      setInput("");
      requestAnimationFrame(resizeTextarea);

      const history = [...messages, { role: "user", content: question }];
      setMessages([...history, { role: "assistant", content: "" }]);
      setStreaming(true);
      setNearBottom(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const setLast = (patch) =>
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            ...copy[copy.length - 1],
            ...(typeof patch === "string" ? { content: patch } : patch),
          };
          return copy;
        });

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          let msg = "Something went wrong. Please try again.";
          try {
            const data = await res.json();
            if (data?.error) msg = data.error;
          } catch {}
          setLast({ content: msg, error: true });
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setLast(acc);
        }
        if (!acc.trim()) {
          setLast({ content: "(The assistant returned an empty answer.)" });
        }
      } catch (err) {
        if (err?.name !== "AbortError") {
          setLast({ content: "Connection lost. Please try again.", error: true });
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [input, messages, streaming, resizeTextarea],
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  return (
    // Fills the space between the header and the floating nav (1.25rem = main's top padding)
    <div className="flex flex-col h-[calc(100dvh_-_var(--header-h)_-_var(--nav-space)_-_1.25rem)]">
      {/* Chat header: Bitbit is the assistant */}
      <div className="mb-3 flex shrink-0 items-center gap-3 rounded-card border bg-card py-2 pr-2 pl-3 shadow-card">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Image src="/mascot/bitbit-head.webp" alt="" width={34} height={34} />
        </span>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg leading-tight font-semibold">Bitbit</h1>
          <p className="text-xs text-muted-foreground truncate">
            Knows your pantry: cooking, buying and restocking
          </p>
        </div>
        {hasMessages && (
          <Button
            variant="ghost"
            size="icon"
            onClick={newChat}
            disabled={streaming}
            aria-label="Start a new conversation"
            title="Start a new conversation"
          >
            <RotateCcw className="size-5" aria-hidden="true" />
          </Button>
        )}
      </div>

      {/* Conversation area */}
      <div className="relative flex-1 min-h-0">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          role="log"
          aria-live="polite"
          aria-label="Conversation with Bitbit"
          className="h-full overflow-y-auto flex flex-col gap-2.5 px-0.5 py-1"
        >
          {!hasMessages ? (
            /* Empty state */
            <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
              <Bitbit mood="happy" size="sm" alt="" className="mb-3" />
              <h2 className="text-xl font-semibold">Your pantry assistant</h2>
              <p className="text-sm text-muted-foreground mt-1 mb-6 max-w-[16rem]">
                Ask about meals you can make, what to buy next, or what needs restocking.
              </p>
              <div className="grid gap-2 w-full max-w-xs">
                {SUGGESTIONS.map(({ Icon, label, prompt }) => (
                  <button
                    key={label}
                    onClick={() => send(prompt)}
                    className="flex min-h-12 items-center gap-3 rounded-[var(--radius-control)] border bg-card px-4 py-3 text-left shadow-card
                               transition-colors hover:border-primary/40 hover:bg-primary/5 motion-safe:active:scale-[0.98]
                               focus-visible:outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    <Icon className="size-5 text-primary shrink-0" aria-hidden="true" />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => {
              const isTyping =
                m.role === "assistant" && !m.content && streaming && i === messages.length - 1;
              return (
                <div
                  key={i}
                  data-role={m.role}
                  data-state={m.error ? "error" : undefined}
                  className={
                    m.role === "user"
                      ? "self-end max-w-[85%] bg-primary text-primary-foreground rounded-2xl rounded-br-md px-3.5 py-2 text-sm whitespace-pre-wrap animate-in fade-in slide-in-from-bottom-1 duration-200"
                      : `self-start max-w-[85%] rounded-2xl rounded-bl-md px-3.5 py-2 text-sm whitespace-pre-wrap animate-in fade-in slide-in-from-bottom-1 duration-200 ${
                          m.error
                            ? "bg-danger-soft border border-danger/30 text-danger"
                            : "bg-card border"
                        }`
                  }
                >
                  {isTyping ? <TypingDots /> : m.content}
                </div>
              );
            })
          )}
          <div ref={endRef} className="h-px" />
        </div>

        {/* Scroll-to-bottom affordance */}
        {hasMessages && !nearBottom && (
          <button
            onClick={scrollToBottom}
            aria-label="Scroll to latest message"
            className="absolute bottom-3 right-2 flex size-11 items-center justify-center rounded-full border bg-card
                       text-muted-foreground shadow-raised transition-colors hover:text-foreground
                       outline-none focus-visible:ring-3 focus-visible:ring-ring/60
                       motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in motion-safe:duration-150"
          >
            <ArrowDown className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="shrink-0 mt-3 flex items-end gap-2 rounded-[20px] border bg-card p-1.5 shadow-raised
                   focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 transition-colors"
      >
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            resizeTextarea();
          }}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask Bitbit about your pantry…"
          disabled={streaming}
          aria-label="Ask the AI assistant"
          className="border-0 rounded-[14px] min-h-11 max-h-[7.5rem] resize-none py-2.5 focus-visible:ring-0 focus-visible:border-0 bg-transparent"
        />
        {streaming ? (
          <Button
            type="button"
            size="icon"
            variant="destructive"
            onClick={stop}
            aria-label="Stop generating"
            title="Stop generating"
            className="size-11 shrink-0 rounded-[14px]"
          >
            <Square className="size-4 fill-current" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim()}
            aria-label="Send message"
            title="Send message"
            className="size-11 shrink-0 rounded-[14px]"
          >
            <Send className="size-5" aria-hidden="true" />
          </Button>
        )}
      </form>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1" role="img" aria-label="Bitbit is typing">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="w-1.5 h-1.5 bg-muted-foreground rounded-full motion-safe:animate-bounce"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}
