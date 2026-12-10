import { Info } from "lucide-react";

export const DISCLAIMER =
  "AI-generated content may contain inaccuracies. Always review and verify important information before using it professionally.";

export function Disclaimer() {
  return (
    <p className="flex items-start gap-2 rounded-lg border bg-card px-4 py-3 text-xs text-muted-foreground">
      <Info className="mt-0.5 size-3.5 shrink-0 text-info" />
      <span>{DISCLAIMER}</span>
    </p>
  );
}
