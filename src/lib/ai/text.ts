export function pick<T>(arr: readonly T[], seed: number): T {
  const v = arr[Math.abs(seed) % arr.length];
  if (v === undefined) throw new Error("empty");
  return v;
}

export function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const STOP = new Set(
  "a an the and or but if then of to in on for with at by from as is are was were be been being it its this that these those i you he she we they me my our your their them us not no do does did have has had will would can could should may might about into over than so such very just also more most some any each other what which who whom how why when where all both few many much up out there here own same too only s t".split(
    " ",
  ),
);

export function keywords(text: string, n = 6): string[] {
  const counts = new Map<string, number>();
  for (const w of text.toLowerCase().match(/[a-z][a-z'-]{2,}/g) ?? []) {
    if (STOP.has(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, n)
    .map(([w]) => w);
}

export function sentences(text: string): string[] {
  return (text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}

export function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
