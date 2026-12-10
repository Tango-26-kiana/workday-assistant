import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { NAV } from "@/components/app/nav";
import { useSession } from "@/components/app/session";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Workplace Productivity" },
      { name: "description", content: "Draft emails, research topics and chat with a workplace assistant." },
      { property: "og:title", content: "AI Workplace Productivity" },
      { property: "og:description", content: "Draft emails, research topics and chat with a workplace assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const TIPS: Record<string, string> = {
  "/email": "Try: “Ask my manager Sarah for Friday off to attend a family event”",
  "/research": "Try a topic, a question, or paste a full article",
  "/chat": "Try: “How do I prioritise when everything is urgent?”",
};

function Index() {
  const { email, research, chat } = useSession();
  const stats = [
    { label: "Emails drafted", value: email.result ? 1 : 0 },
    { label: "Research briefs", value: research.result ? 1 : 0 },
    { label: "Chat messages", value: chat.length },
  ];
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Good to see you.</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pick a tool to get started. Your work stays in this session only.</p>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4 shadow-card sm:p-5">
            <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {NAV.slice(1).map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className="group flex flex-col rounded-xl border bg-card p-6 shadow-card transition-colors hover:border-info/40"
          >
            <div className="flex items-center justify-between">
              <div className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                <n.icon className="size-4" />
              </div>
              <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-info" />
            </div>
            <h3 className="mt-5 font-semibold">{n.label}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{n.desc}</p>
            <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">{TIPS[n.to]}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
