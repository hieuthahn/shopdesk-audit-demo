import { FunctionsHttpError } from "@supabase/supabase-js";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { config } from "../config";
import { supabase } from "../lib/supabase";
import { RichText } from "./RichText";

type Bubble = { role: "customer" | "assistant"; text: string };
type ChatResponse = { reply: string; session_id: string };

async function describeError(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    const body = (await error.context.json().catch(() => null)) as { error?: string } | null;
    if (body?.error) return body.error;
  }
  return "The assistant is unavailable right now. Please try again.";
}

export function ChatWidget() {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [open, setOpen] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const sessionId = useRef<string | null>(null);
  const logEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sessionId.current = null;
    setBubbles([]);
  }, [userId]);

  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: "end" });
  }, [bubbles, open]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;
    setDraft("");
    setSending(true);
    setBubbles((prev) => [...prev, { role: "customer", text: message }]);

    const { data, error } = await supabase.functions.invoke<ChatResponse>("support-chat", {
      body: { message, session_id: sessionId.current },
    });
    if (error || !data) {
      const text = await describeError(error);
      setBubbles((prev) => [...prev, { role: "assistant", text }]);
    } else {
      sessionId.current = data.session_id;
      setBubbles((prev) => [...prev, { role: "assistant", text: data.reply }]);
    }
    setSending(false);
  }

  if (!open) {
    return (
      <button type="button" className="chat-toggle" onClick={() => setOpen(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" />
        </svg>
        Chat with support
      </button>
    );
  }

  return (
    <section className="chat-panel" aria-label={config.assistantName}>
      <header>
        <div>
          <p className="title">{config.assistantName}</p>
          <p className="subtitle">{config.assistantTagline}</p>
        </div>
        <button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="Close chat">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>
      <div className="chat-log" role="log" aria-live="polite">
        <p className="bubble assistant">{config.chatWelcome}</p>
        {!session && <p className="muted small hint">Log in to ask about your orders or open a return.</p>}
        {bubbles.map((bubble, index) => (
          <p key={index} className={`bubble ${bubble.role}`}>
            {bubble.role === "assistant" ? <RichText text={bubble.text} /> : bubble.text}
          </p>
        ))}
        {sending && <p className="bubble assistant muted">Typing...</p>}
        <div ref={logEnd} />
      </div>
      <form onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={config.chatPlaceholder}
          maxLength={1000}
          aria-label="Your message"
        />
        <button type="submit" className="btn btn-sm" disabled={sending || !draft.trim()}>Send</button>
      </form>
    </section>
  );
}
