"use client";

import { FormEvent, useEffect, useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

const CHAT_STORAGE_KEY = "oki-chat-messages";
const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    role: "assistant",
    text: "Zapytaj o podatek OKI 2027. To symulacja edukacyjna, nie porada podatkowa ani inwestycyjna.",
  },
];

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }
  const message = value as ChatMessage;
  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.text === "string" &&
    message.text.length > 0
  );
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    return <span key={index}>{part}</span>;
  });
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(DEFAULT_MESSAGES);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const restored = parsed.filter(isChatMessage);
          if (restored.length > 0) {
            setMessages(restored);
          }
        }
      }
    } catch {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
  }, [hydrated, messages]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (!question || pending) {
      return;
    }

    setInput("");
    setMessages((current) => [...current, { role: "user", text: question }]);
    setPending(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/ask`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question }),
        },
      );
      const data: { answer?: string; detail?: string } = await response.json();
      const text = response.ok
        ? (data.answer ?? "Brak odpowiedzi.")
        : typeof data.detail === "string"
          ? data.detail
          : "Asystent chwilowo niedostępny";
      setMessages((current) => [...current, { role: "assistant", text }]);
    } catch {
      setMessages((current) => [
        ...current,
        { role: "assistant", text: "Serwer niedostępny" },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3">
      {open ? (
        <section className="flex h-[min(28rem,calc(100dvh-6.5rem))] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          <header className="flex items-center justify-between bg-teal-900 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Asystent OKI</p>
              <p className="text-xs text-teal-100">Symulacja edukacyjna</p>
            </div>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-sm text-teal-100 hover:bg-teal-800"
              onClick={() => setOpen(false)}
            >
              Zamknij
            </button>
          </header>

          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {messages.map((message, index) => (
              <p
                key={`${message.role}-${index}`}
                className={
                  message.role === "user"
                    ? "ml-8 whitespace-pre-wrap rounded-2xl bg-teal-800 px-3 py-2 text-sm text-white"
                    : "mr-8 whitespace-pre-wrap rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-800"
                }
              >
                {message.role === "assistant"
                  ? renderInlineMarkdown(message.text)
                  : message.text}
              </p>
            ))}
            {pending ? (
              <p className="mr-8 rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-500">
                Piszę odpowiedź…
              </p>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex gap-2 border-t border-slate-200 p-3"
          >
            <input
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Np. ile podatku przy 30 tys. oszczędności?"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-teal-800 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              Wyślij
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        className="rounded-full bg-teal-800 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-teal-900"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? "Ukryj czat" : "Zapytaj asystenta"}
      </button>
    </div>
  );
}
