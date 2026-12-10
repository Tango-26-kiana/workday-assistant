import { createFileRoute } from "@tanstack/react-router";
import { FileSearch, Lightbulb, ListChecks, Search, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, EmptyState, ErrorText, LoadingState, Panel } from "@/components/app/Panel";
import { useSession } from "@/components/app/session";
import { runResearch, type ResearchResult } from "@/lib/ai/research";
import { delay } from "@/lib/ai/text";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — AI Workplace Productivity" },
      { name: "description", content: "Turn topics, questions or articles into summaries, insights and recommendations." },
      { property: "og:title", content: "AI Research Assistant" },
      { property: "og:description", content: "Turn topics, questions or articles into summaries, insights and recommendations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

function toText(r: ResearchResult) {
  return [
    r.title,
    "",
    "SUMMARY",
    ...r.summary,
    "",
    "KEY INSIGHTS",
    ...r.insights.map((i) => `• ${i}`),
    "",
    "RECOMMENDATIONS",
    ...r.recommendations.map((x, i) => `${i + 1}. ${x}`),
  ].join("\n");
}

function ResearchPage() {
  const { research, setResearch } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const words = research.input.trim() ? research.input.trim().split(/\s+/).length : 0;

  async function onGenerate() {
    if (research.input.trim().length < 4) {
      setError("Enter a topic, a question, or paste an article to analyse.");
      return;
    }
    setError("");
    setLoading(true);
    await delay(1200 + Math.random() * 800);
    setResearch((r) => ({ ...r, result: runResearch(r.input) }));
    setLoading(false);
  }

  const r = research.result;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Panel title="Your input" className="lg:self-start">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="research">Topic, question or article</Label>
            <Textarea
              id="research"
              rows={10}
              value={research.input}
              onChange={(e) => setResearch((s) => ({ ...s, input: e.target.value }))}
              placeholder="e.g. How can small teams adopt a four-day work week? — or paste an article here"
            />
            <p className="text-xs text-muted-foreground">
              {words} words · {words > 60 ? "will be analysed as an article" : "will be researched as a topic"}
            </p>
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <div className="flex gap-2">
            <Button onClick={onGenerate} disabled={loading} className="flex-1">
              <Sparkles /> {loading ? "Analysing…" : "Generate research"}
            </Button>
            <Button
              variant="outline"
              disabled={loading}
              onClick={() => {
                setResearch({ input: "", result: null });
                setError("");
              }}
            >
              <X /> Clear
            </Button>
          </div>
        </div>
      </Panel>
      <Panel title="Research results" action={r && !loading ? <CopyButton text={toText(r)} /> : null}>
        {loading ? (
          <LoadingState label="Reading and analysing…" />
        ) : r ? (
          <div className="space-y-6">
            <div>
              <span className="rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-medium text-info">
                {r.mode === "article" ? "Article analysis" : "Topic brief"}
              </span>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{r.title}</h3>
              {r.keyTerms.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {r.keyTerms.map((k) => (
                    <span key={k} className="rounded-md border px-2 py-0.5 text-xs text-muted-foreground">{k}</span>
                  ))}
                </div>
              )}
            </div>
            <Section icon={FileSearch} title="Summary">
              <div className="space-y-2 text-sm leading-relaxed">{r.summary.map((s, i) => <p key={i}>{s}</p>)}</div>
            </Section>
            <Section icon={Lightbulb} title="Key insights">
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">{r.insights.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </Section>
            <Section icon={ListChecks} title="Recommendations">
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">{r.recommendations.map((s, i) => <li key={i}>{s}</li>)}</ol>
            </Section>
          </div>
        ) : (
          <EmptyState icon={Search} title="Nothing analysed yet" text="Enter a topic or paste an article. You'll get a summary, key insights and recommendations." />
        )}
      </Panel>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: typeof Search; title: string; children: React.ReactNode }) {
  return (
    <div className="border-t pt-5">
      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-info" /> {title}
      </h4>
      {children}
    </div>
  );
}
