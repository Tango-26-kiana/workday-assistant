import { createFileRoute } from "@tanstack/react-router";
import { Mail, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton, EmptyState, ErrorText, LoadingState, Panel } from "@/components/app/Panel";
import { useSession } from "@/components/app/session";
import { generateEmail, type Tone } from "@/lib/ai/email";
import { delay } from "@/lib/ai/text";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AI Workplace Productivity" },
      { name: "description", content: "Generate professional emails in formal, friendly or persuasive tones." },
      { property: "og:title", content: "Smart Email Generator" },
      { property: "og:description", content: "Generate professional emails in formal, friendly or persuasive tones." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

const TONES: { value: Tone; label: string; hint: string }[] = [
  { value: "formal", label: "Formal", hint: "Polished and professional" },
  { value: "friendly", label: "Friendly", hint: "Warm and approachable" },
  { value: "persuasive", label: "Persuasive", hint: "Confident and convincing" },
];

function EmailPage() {
  const { email, setEmail } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onGenerate() {
    if (email.instruction.trim().split(/\s+/).length < 3) {
      setError("Please describe the email in a few more words, e.g. who it's for and what it's about.");
      return;
    }
    setError("");
    setLoading(true);
    await delay(900 + Math.random() * 700);
    const result = generateEmail(email.instruction, email.tone, email.sender);
    setEmail((e) => ({ ...e, result }));
    setLoading(false);
  }

  const full = email.result ? `Subject: ${email.result.subject}\n\n${email.result.body}` : "";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Instructions">
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="instr">What should the email say?</Label>
            <Textarea
              id="instr"
              rows={6}
              value={email.instruction}
              onChange={(e) => setEmail((s) => ({ ...s, instruction: e.target.value }))}
              placeholder="e.g. Follow up with James about the Q3 budget proposal I sent last week"
            />
          </div>
          <div className="space-y-2">
            <Label>Tone</Label>
            <div className="grid grid-cols-3 gap-2" role="radiogroup">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={email.tone === t.value}
                  onClick={() => setEmail((s) => ({ ...s, tone: t.value }))}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-left transition-colors",
                    email.tone === t.value ? "border-info bg-info-soft" : "hover:bg-muted",
                  )}
                >
                  <span className="block text-sm font-medium">{t.label}</span>
                  <span className="hidden text-xs text-muted-foreground sm:block">{t.hint}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sender">Your name (optional)</Label>
            <Input
              id="sender"
              value={email.sender}
              onChange={(e) => setEmail((s) => ({ ...s, sender: e.target.value }))}
              placeholder="Used in the sign-off"
            />
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          <div className="flex gap-2">
            <Button onClick={onGenerate} disabled={loading} className="flex-1">
              <Sparkles /> {loading ? "Generating…" : "Generate email"}
            </Button>
            <Button
              variant="outline"
              disabled={loading}
              onClick={() => {
                setEmail({ instruction: "", tone: "formal", sender: "", result: null });
                setError("");
              }}
            >
              <X /> Clear
            </Button>
          </div>
        </div>
      </Panel>
      <Panel title="Generated email" action={email.result && !loading ? <CopyButton text={full} /> : null}>
        {loading ? (
          <LoadingState label="Writing your email…" />
        ) : email.result ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Subject</p>
              <p className="mt-1 text-sm font-medium">{email.result.subject}</p>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed">{email.result.body}</p>
          </div>
        ) : (
          <EmptyState icon={Mail} title="No email yet" text="Describe what you need and choose a tone. Your draft will appear here." />
        )}
      </Panel>
    </div>
  );
}
