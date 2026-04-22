"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { MessageMarkdown } from "./components/MessageMarkdown";

export default function Home() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const busy = status === "submitted" || status === "streaming";
  const isEmpty = messages.length === 0;

  const scrollRef = useRef<HTMLDivElement>(null);
  const [stickToBottom, setStickToBottom] = useState(true);

  useEffect(() => {
    if (!stickToBottom) return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, status, stickToBottom]);

  function handleScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    const nearBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setStickToBottom(nearBottom);
  }

  function submitPrompt() {
    if (!input.trim() || busy) return;
    void sendMessage({ text: input });
    setInput("");
    setStickToBottom(true);
  }

  const composer = (
    <form
      className="flex items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submitPrompt();
      }}
    >
      <input
        className="max-h-60 min-h-12 flex-1 resize-y rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm shadow-sm outline-none ring-emerald-500/30 focus:border-emerald-500 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-900"
        value={input}
        placeholder="Ask about layering, services, DDD, events…"
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (
            e.key === "Enter" &&
            !e.shiftKey &&
            !e.nativeEvent.isComposing
          ) {
            e.preventDefault();
            submitPrompt();
          }
        }}
        disabled={busy}
      />
      <div className="flex gap-2">
        {busy ? (
          <button
            type="button"
            className="min-h-12 rounded-2xl border border-zinc-200 bg-white px-4 text-sm font-medium shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            onClick={() => void stop()}
          >
            Stop
          </button>
        ) : null}
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-medium text-white shadow-sm disabled:opacity-40"
        >
          {busy ? (
            <>
              <span
                className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              />
              <span>{status === "streaming" ? "Replying…" : "Sending…"}</span>
            </>
          ) : (
            "Send"
          )}
        </button>
      </div>
    </form>
  );

  return (
    <div className="relative flex h-dvh flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="shrink-0 bg-zinc-50/80 backdrop-blur dark:bg-zinc-950/80">
        <div className="mx-auto w-full max-w-2xl px-4 py-4">
          <h1 className="text-lg font-semibold tracking-tight">
            Software architecture tutor (RAG)
          </h1>
        </div>
      </header>

      {isEmpty ? (
        <main className="flex flex-1 flex-col items-center justify-center px-4">
          <div className="w-full max-w-2xl">
            <h2 className="mb-8 text-center text-2xl font-semibold tracking-tight sm:text-3xl">
              Ask about patterns, tradeoffs, and boundaries
            </h2>
            <p className="mb-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
              Answers are grounded in local markdown notes under{" "}
              <code className="rounded bg-zinc-200 px-1.5 py-0.5 text-xs dark:bg-zinc-800">
                content/architecture
              </code>
              .
            </p>
            {composer}
            {error && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                {error.message}
              </p>
            )}
          </div>
        </main>
      ) : (
        <>
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-6 pb-40">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col gap-1 rounded-lg px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "ml-8 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-50"
                      : "mr-8 bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                  }`}
                >
                  <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    {m.role}
                  </span>
                  {m.parts.map((part, i) =>
                    part.type === "text" ? (
                      <MessageMarkdown key={i} text={part.text} />
                    ) : null,
                  )}
                </div>
              ))}
              {status === "submitted" && (
                <div
                  className="mr-8 flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                  aria-live="polite"
                  aria-label="Tutor is thinking"
                >
                  <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    assistant
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500 [animation-delay:-0.3s] dark:bg-zinc-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500 [animation-delay:-0.15s] dark:bg-zinc-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-500 dark:bg-zinc-400" />
                    <span className="ml-2 text-xs italic">thinking…</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 shrink-0">
            <div className="h-10 bg-gradient-to-t from-zinc-50 to-transparent dark:from-zinc-950" />
            <div className="pointer-events-auto bg-zinc-50 dark:bg-zinc-950">
              <div className="mx-auto w-full max-w-2xl px-4 pb-4">
                {!stickToBottom && (
                  <button
                    type="button"
                    onClick={() => {
                      setStickToBottom(true);
                      const el = scrollRef.current;
                      if (el) el.scrollTop = el.scrollHeight;
                    }}
                    className="mx-auto mb-2 block rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 shadow-sm hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Jump to latest ↓
                  </button>
                )}

                {error && (
                  <p className="mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                    {error.message}
                  </p>
                )}

                {composer}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
