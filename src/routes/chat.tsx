import { createFileRoute } from "@tanstack/react-router";
import { MessagesSquare, Send, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, EmptyState, ErrorText } from "@/components/app/Panel";
import { RichText } from "@/components/app/RichText";
import { useSession } from "@/components/app/session";
import { chatReply } from "@/lib/ai/chat";
import { delay } from "@/lib/ai/text";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Workplace Chat — AI Workplace Productivity" },
      { name: "description", content: "Chat with an assistant about meetings, priorities, feedback and more." },
      { property: "og:title", content: "AI Workplace Chat" },
      { property: "og:description", content: "Chat with an assistant about meetings, priorities, feedback and more." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How do I prioritise when everything is urgent?",
  "How should I give constructive feedback?",
  "Tips for running a better meeting",
  "How do I ask for a raise?",
];

function ChatPage() {
  const { chat, setChat } = useSession();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.length, loading]);

  async function send(text: string) {
    const t = text.trim();
    if (!t) {
      setError("Type a message first.");
      return;
    }
    setError("");
    const userMsg = { id: crypto.randomUUID(), role: "user" as const, content: t };
    const history = [...chat, userMsg];
    setChat(history);
    setInput("");
    setLoading(true);
    await delay(700 + Math.min(t.length * 8, 900) + Math.random() * 500);
    const reply = chatReply(chat, t);
    setChat((h) => [...h, { id: crypto.randomUUID(), role: "assistant", content: reply }]);
    setLoading(false);
  }

  return (
    <section className="flex h-[calc(100dvh-14rem)] min-h-[480px] flex-col rounded-xl border bg-card shadow-card">
      <div className="flex min-h-14 items-center justify-between gap-2 border-b px-5 py-3">
        <h2 className="text-sm font-semibold">Conversation</h2>
        <Button size="sm" variant="ghost" disabled={!chat.length || loading} onClick={() => setChat([])}>
          <Trash2 /> Clear chat
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {chat.length === 0 && !loading ? (
          <div className="flex h-full flex-col">
            <EmptyState icon={MessagesSquare} title="Start a conversation" text="Ask about priorities, meetings, feedback, presentations or anything else at work." />
            <div className="mx-auto grid w-full max-w-xl gap-2 pb-4 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="rounded-lg border px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            {chat.map((m) => (
              <div key={m.id} className={cn("flex gap-3", m.role === "user" && "justify-end")}>
                {m.role === "assistant" && (
                  <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                    <Sparkles className="size-4" />
                  </div>
                )}
                <div
                  className={cn(
                    "group min-w-0 max-w-[85%] rounded-2xl px-4 py-3",
                    m.role === "user" ? "bg-primary text-primary-foreground" : "border bg-background",
                  )}
                >
                  {m.role === "user" ? <p className="whitespace-pre-line text-sm">{m.content}</p> : <RichText text={m.content} />}
                  {m.role === "assistant" && (
                    <div className="mt-3 flex justify-end">
                      <CopyButton text={m.content.replace(/\*\*/g, "")} />
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3" role="status" aria-label="Assistant is typing">
                <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Sparkles className="size-4" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl border bg-background px-4 py-3">
                  {[0, 150, 300].map((d) => (
                    <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>
      <form
        className="border-t p-3 sm:p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        {error && <div className="mb-2"><ErrorText>{error}</ErrorText></div>}
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <Textarea
            aria-label="Message"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!loading) void send(input);
              }
            }}
            placeholder="Ask a workplace question…"
            className="max-h-40 min-h-11 resize-none"
          />
          <Button type="submit" size="icon" className="size-11 shrink-0" disabled={loading} aria-label="Send message">
            <Send />
          </Button>
        </div>
      </form>
    </section>
  );
}
