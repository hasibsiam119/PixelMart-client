"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Headset } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { getAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatApiResponse = {
  reply?: unknown;
  error?: unknown;
};

const DEFAULT_ERROR = "Something went wrong, please try again.";
const REQUEST_TIMEOUT_MS = 35000;

export default function Chatbot() {
  const { data: session } = authClient.useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedMessage, setFailedMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "হ্যালো! আমাদের website সম্পর্কে কী জানতে চান?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSendingRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const isExpanded = isHovered || isFocused;

  // নতুন message এলে chat window-এর সর্বশেষ message-এ scroll করবে
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  const sendMessage = async (rawText: string, isRetry = false) => {
    const text = rawText.trim();
    if (!text || isSendingRef.current) return;

    const conversation: ChatMessage[] = isRetry
      ? messages
      : [...messages, { role: "user", content: text }];

    isSendingRef.current = true;
    if (!isRetry) {
      setMessages(conversation);
      setInput("");
    }
    setError("");
    setIsLoading(true);

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const token = session ? await getAuthToken() : null;
      const headers = new Headers({ "Content-Type": "application/json" });
      if (token) headers.set("Authorization", `Bearer ${token}`);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({ messages: conversation }),
        signal: controller.signal,
      });

      const rawBody = await response.text();
      let data: ChatApiResponse | null = null;

      try {
        const parsed: unknown = rawBody ? JSON.parse(rawBody) : null;
        if (parsed && typeof parsed === "object") {
          data = parsed as ChatApiResponse;
        }
      } catch {
        data = null;
      }

      if (!response.ok) {
        setError(
          typeof data?.error === "string" && data.error.trim()
            ? data.error.trim()
            : DEFAULT_ERROR
        );
        setFailedMessage(text);
        return;
      }

      if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
        setError(DEFAULT_ERROR);
        setFailedMessage(text);
        return;
      }

      const reply = data.reply.trim();
      setFailedMessage("");
      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: reply },
      ]);
    } catch {
      setError(
        timedOut
          ? "The assistant took too long to respond. Please try again."
          : DEFAULT_ERROR
      );
      setFailedMessage(text);
    } finally {
      clearTimeout(timeoutId);
      isSendingRef.current = false;
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendMessage(input);
  };

  return (
    <>
      {isOpen && (
        <section
          aria-label="Website assistant chat"
          className="fixed bottom-20 right-4 z-50 flex h-[min(520px,75vh)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-xl"
        >
          <div className="flex items-center justify-between bg-surface-dark px-4 py-3 text-white">
            <div>
              <h3 className="font-semibold text-white">Website Assistant</h3>
              <p className="text-xs text-white/70">Ask us anything</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 text-white/80 transition-colors outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-highlight"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm whitespace-pre-wrap ${
                  message.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {message.content}
              </div>
            ))}

            {isLoading && (
              <div
                role="status"
                aria-label="Assistant is typing"
                className="flex w-fit items-center gap-1 rounded-xl bg-muted px-3 py-2 text-muted-foreground"
              >
                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s] motion-reduce:animate-none" />
                <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s] motion-reduce:animate-none" />
                <span className="size-1.5 animate-bounce rounded-full bg-current motion-reduce:animate-none" />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="max-w-[85%] rounded-xl bg-muted px-3 py-2 text-sm text-muted-foreground"
              >
                <p>{error}</p>
                {failedMessage && !isLoading && (
                  <button
                    type="button"
                    onClick={() => void sendMessage(failedMessage, true)}
                    className="mt-1 text-xs font-medium underline underline-offset-2 transition-colors hover:text-foreground"
                  >
                    Try again
                  </button>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-border p-3"
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন..."
              maxLength={500}
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/40 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </form>
        </section>
      )}

      <motion.button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setIsHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setIsHovered(false);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label={isOpen ? "Close chat" : "Chat with AI"}
        aria-expanded={isOpen}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        className="fixed right-4 bottom-4 z-50 flex h-14 min-w-14 items-center justify-center overflow-hidden rounded-full bg-primary px-4 text-primary-foreground shadow-lg shadow-primary/30 transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Headset className="size-6 shrink-0" aria-hidden="true" />
        <motion.span
          initial={false}
          animate={{
            width: isExpanded ? "auto" : 0,
            marginLeft: isExpanded ? 8 : 0,
            opacity: isExpanded ? 1 : 0,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  width: { type: "spring", stiffness: 420, damping: 34 },
                  marginLeft: { type: "spring", stiffness: 420, damping: 34 },
                  opacity: { duration: 0.18, ease: "easeOut" },
                }
          }
          className="overflow-hidden text-sm font-medium whitespace-nowrap"
        >
          Chat with AI
        </motion.span>
      </motion.button>
    </>
  );
}
