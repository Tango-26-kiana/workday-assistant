import { capitalize, hash, keywords, pick, sentences } from "./text";

export interface ResearchResult {
  title: string;
  mode: "article" | "topic";
  summary: string[];
  insights: string[];
  recommendations: string[];
  keyTerms: string[];
}

function summarizeArticle(text: string): ResearchResult {
  const sents = sentences(text);
  const keys = keywords(text, 10);
  const scored = sents.map((s, i) => {
    const low = s.toLowerCase();
    let score = keys.reduce((acc, k, idx) => acc + (low.includes(k) ? 10 - idx : 0), 0);
    if (i === 0) score += 6;
    if (/\d/.test(s)) score += 3;
    return { s, i, score };
  });
  const top = [...scored].sort((a, b) => b.score - a.score);
  const summary = top.slice(0, 3).sort((a, b) => a.i - b.i).map((x) => x.s);
  const insightSrc = top.slice(3, 8).filter((x) => /\d|because|result|increase|decrease|should|must|key|important|however/i.test(x.s));
  const insights = (insightSrc.length ? insightSrc : top.slice(3, 6)).slice(0, 4).map((x) => x.s);
  const k0 = keys[0] ?? "the subject";
  const k1 = keys[1] ?? "related factors";
  const k2 = keys[2] ?? "outcomes";
  const words = text.split(/\s+/).length;
  insights.push(
    `The text centres on "${k0}", with "${k1}" and "${k2}" as recurring supporting themes across ${sents.length} sentences (~${words} words).`,
  );
  return {
    title: capitalize(`Analysis: ${k0} and ${k1}`),
    mode: "article",
    summary,
    insights,
    recommendations: [
      `Validate the main claims about ${k0} against at least one independent, recent source.`,
      `Identify how ${k1} applies to your team's current priorities before acting on it.`,
      `Share a short brief of these points with stakeholders and gather questions on ${k2}.`,
      "Note any figures quoted and confirm their date and methodology before reusing them.",
    ],
    keyTerms: keys.slice(0, 8),
  };
}

const LENSES = [
  ["Strategic", "how {t} shapes long-term direction and competitive positioning"],
  ["Operational", "the processes, tools and roles needed to execute on {t}"],
  ["People", "how {t} affects skills, culture, collaboration and change readiness"],
  ["Financial", "the costs, savings and return on investment associated with {t}"],
  ["Risk", "compliance, security and reputational considerations around {t}"],
] as const;

function researchTopic(input: string): ResearchResult {
  const q = input.trim().replace(/\?+$/, "");
  const isQuestion = /^(what|how|why|should|can|is|are|does|do|which|when)\b/i.test(q);
  const topic = q
    .replace(/^(what|how|why|should|can|is|are|does|do|which|when)\s+(is|are|do|does|can|should|to|we|i)?\s*/i, "")
    .replace(/^(the|a|an)\s+/i, "")
    .trim() || q;
  const seed = hash(q);
  const lensA = LENSES[seed % LENSES.length] ?? LENSES[0];
  const lensB = LENSES[(seed + 2) % LENSES.length] ?? LENSES[1];

  const summary = [
    isQuestion
      ? `In short: the answer to "${q}?" depends largely on your organisation's goals, maturity and constraints, but several consistent patterns emerge.`
      : `${capitalize(topic)} is an area of growing importance for modern organisations, influencing both day-to-day work and longer-term planning.`,
    `Viewed through a ${lensA[0].toLowerCase()} lens, the key question is ${lensA[1].replaceAll("{t}", topic)}. From a ${lensB[0].toLowerCase()} perspective, attention shifts to ${lensB[1].replaceAll("{t}", topic)}.`,
    pick(
      [
        `Organisations that succeed with ${topic} usually start small, measure outcomes early and scale what works rather than committing to large upfront programmes.`,
        `The most common pitfall with ${topic} is treating it as a one-off initiative rather than an ongoing capability that needs ownership and iteration.`,
      ],
      seed,
    ),
  ];

  const insights = [
    `Clear ownership matters: initiatives around ${topic} stall when accountability is spread across too many teams.`,
    `Measurable goals (time saved, error rates, adoption) make it far easier to justify continued investment in ${topic}.`,
    `${lensB[0]} factors are frequently underestimated — ${lensB[1].replaceAll("{t}", topic)} often determines success more than the technology or method itself.`,
    pick(
      [
        `Early communication reduces resistance; people adopt changes related to ${topic} faster when they understand the "why".`,
        `Benchmarking against peers can reveal quick wins in ${topic} that internal teams overlook.`,
      ],
      seed >> 2,
    ),
  ];

  return {
    title: capitalize(isQuestion ? q + "?" : `Research brief: ${topic}`),
    mode: "topic",
    summary,
    insights,
    recommendations: [
      `Define one or two concrete outcomes you expect from ${topic} within the next 90 days.`,
      `Run a small pilot with a single team, and capture baseline metrics before you start.`,
      `Assign a named owner and a review cadence (e.g. fortnightly) to track progress.`,
      `Consult current industry reports or subject-matter experts to validate assumptions about ${topic}.`,
    ],
    keyTerms: keywords(topic + " " + topic, 5),
  };
}

export function runResearch(input: string): ResearchResult {
  const wordCount = input.trim().split(/\s+/).length;
  return wordCount > 60 && sentences(input).length >= 3 ? summarizeArticle(input) : researchTopic(input);
}
