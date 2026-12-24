"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChefHat, Send, X } from "lucide-react";
import { api } from "@/lib/api";

type Message = { role: "user" | "assistant"; text: string; error?: boolean };
const hello: Message = { role: "assistant", text: "Hello! Tell me your event type, guest count, budget and food preferences, and I'll suggest packages." };
const ideas = ["Birthday for 80 guests, budget 40,000 BDT", "What is in the wedding packages?", "How does payment work?"];

// Only internal package links become clickable; everything else stays plain text.
const rich = (text: string) =>
  text.replace(/\*\*/g, "").split(/(\[[^\]]+\]\(\/packages\/[a-f\d]{24}\))/g).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\((.+)\)$/);
    return m ? <Link key={i} href={m[2]} className="link link-secondary font-semibold">{m[1]}</Link> : <Fragment key={i}>{part}</Fragment>;
  });

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([hello]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy, open]);

  const send = async (text: string) => {
    if (!text.trim() || busy) return;
    const next: Message[] = [...messages, { role: "user", text: text.trim() }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const history = next.slice(1).filter((m) => !m.error).slice(-12).map(({ role, text }) => ({ role, text: text.slice(0, 2000) }));
      const { reply } = await api<{ reply: string }>("/assistant", { method: "POST", body: { messages: history }, auth: false });
      setMessages([...next, { role: "assistant", text: reply }]);
    } catch (e) {
      setMessages([...next, { role: "assistant", text: (e as Error).message, error: true }]);
    } finally {
      setBusy(false);
    }
  };

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="btn btn-accent fixed bottom-5 right-5 z-50 rounded-full shadow-lg" aria-label="Open CaterPro Assistant">
        <ChefHat className="size-5" /><span className="hidden sm:inline">CaterPro Assistant</span>
      </button>
    );
  return (
    <section aria-label="CaterPro Assistant" className="fixed bottom-3 right-3 z-50 flex h-[min(34rem,80vh)] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl">
      <header className="flex items-center justify-between bg-primary px-4 py-3 text-primary-content">
        <p className="flex items-center gap-2 font-semibold"><ChefHat className="size-5" />CaterPro Assistant</p>
        <button onClick={() => setOpen(false)} aria-label="Close assistant"><X className="size-5" /></button>
      </header>
      <div className="flex-1 space-y-1 overflow-y-auto p-3 text-sm" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`chat ${m.role === "user" ? "chat-end" : "chat-start"}`}>
            <div className={`chat-bubble whitespace-pre-wrap ${m.role === "user" ? "chat-bubble-primary" : m.error ? "chat-bubble-error" : "bg-base-200"}`}>{rich(m.text)}</div>
          </div>
        ))}
        {messages.length === 1 && ideas.map((s) => <button key={s} className="btn btn-outline btn-primary btn-xs m-1 h-auto py-1" onClick={() => send(s)}>{s}</button>)}
        {busy && <div className="chat chat-start"><div className="chat-bubble bg-base-200"><span className="loading loading-dots loading-sm" /></div></div>}
        <div ref={end} />
      </div>
      <form className="join p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input className="input join-item w-full" placeholder="Ask about packages..." aria-label="Message" maxLength={500} value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn btn-primary join-item" disabled={busy || !input.trim()} aria-label="Send"><Send className="size-4" /></button>
      </form>
    </section>
  );
}
