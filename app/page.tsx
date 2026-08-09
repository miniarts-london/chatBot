"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";

function messageText(parts: { type: string; text?: string }[]) {
  return parts
    .filter((part) => part.type === "text" && part.text)
    .map((part) => part.text)
    .join("");
}

export default function Chat() {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error, stop } = useChat();

  const isBusy = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col px-4 pb-8 pt-10 sm:px-6">
      <header className="mb-8 animate-rise">
        <p className="font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          MiniArts
        </p>
        <p className="mt-2 max-w-md text-base text-ink/65">
          Ask anything — Claude streams answers in real time.
        </p>
      </header>

      <main className="flex flex-1 flex-col gap-4">
        {messages.length === 0 && (
          <div className="animate-rise rounded-2xl border border-mist/70 bg-white/45 px-5 py-6 backdrop-blur-sm">
            <p className="text-sm font-medium text-ink/80">Try asking</p>
            <ul className="mt-3 space-y-2 text-sm text-ink/60">
              <li>“Draft a short product tagline for a ceramics brand.”</li>
              <li>“Explain CSS grid in three sentences.”</li>
              <li>“Help me outline a weekend sketch challenge.”</li>
            </ul>
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === "user";
          const text = messageText(message.parts);

          return (
            <div
              key={message.id}
              className={`animate-rise flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? "rounded-2xl rounded-br-md bg-leaf text-white"
                    : "rounded-2xl rounded-bl-md bg-white/70 text-ink ring-1 ring-mist/80"
                }`}
              >
                {!isUser && (
                  <span className="mb-1 block font-[family-name:var(--font-display)] text-xs font-semibold tracking-wide text-leaf">
                    MiniArts
                  </span>
                )}
                {text}
              </div>
            </div>
          );
        })}

        {isBusy && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-white/70 px-4 py-3 ring-1 ring-mist/80">
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-leaf" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-leaf" />
              <span className="typing-dot h-1.5 w-1.5 rounded-full bg-leaf" />
            </div>
          </div>
        )}

        {error && (
          <p className="animate-rise text-sm text-red-700">
            Something went wrong. Check your Anthropic API key and try again.
          </p>
        )}

        <div ref={bottomRef} />
      </main>

      <form
        className="sticky bottom-4 mt-6 animate-rise"
        onSubmit={(event) => {
          event.preventDefault();
          const value = input.trim();
          if (!value || isBusy) return;
          sendMessage({ text: value });
          setInput("");
        }}
      >
        <div className="flex items-end gap-2 rounded-2xl border border-mist bg-white/80 p-2 shadow-[0_12px_40px_rgba(20,32,28,0.08)] backdrop-blur-md">
          <label htmlFor="message" className="sr-only">
            Message
          </label>
          <textarea
            id="message"
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Message MiniArts…"
            className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-3 py-3 text-[15px] text-ink outline-none placeholder:text-ink/40"
          />
          {isBusy ? (
            <button
              type="button"
              onClick={() => stop()}
              className="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink/90"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="rounded-xl bg-leaf px-4 py-3 text-sm font-semibold text-white transition hover:bg-leaf-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
