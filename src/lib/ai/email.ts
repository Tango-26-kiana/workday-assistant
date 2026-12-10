import { capitalize, hash, pick } from "./text";

export type Tone = "formal" | "friendly" | "persuasive";
export interface EmailResult {
  subject: string;
  body: string;
}

interface Intent {
  key: string;
  match: RegExp;
  subject: (t: string) => string;
  core: Record<Tone, string>;
}

const INTENTS: Intent[] = [
  {
    key: "meeting",
    match: /\b(meet|meeting|call|sync|schedule|catch up|appointment)\b/i,
    subject: (t) => `Request to schedule a meeting${t ? ` regarding ${t}` : ""}`,
    core: {
      formal:
        "I would like to request a meeting to discuss {topic}. Would you be available for a 30-minute session sometime next week? I am happy to accommodate your schedule and can send a calendar invitation once we agree on a time.",
      friendly:
        "I'd love to grab some time to chat about {topic}. Do you have 30 minutes free next week? Just let me know what works best and I'll send over an invite.",
      persuasive:
        "I believe a short conversation about {topic} could save us both significant time down the line. A focused 30-minute session next week would let us align on priorities and move forward with confidence. Could you share a slot that suits you?",
    },
  },
  {
    key: "followup",
    match: /\b(follow[- ]?up|following up|checking in|reminder|remind|status)\b/i,
    subject: (t) => `Following up${t ? ` on ${t}` : ""}`,
    core: {
      formal:
        "I am writing to follow up on {topic}. I wanted to confirm whether there have been any updates and whether any further information is required from my side to proceed.",
      friendly:
        "Just checking in on {topic}. No rush at all — I wanted to see how things are going and whether there's anything I can help with to keep it moving.",
      persuasive:
        "I wanted to follow up on {topic}, as moving forward this week would keep us well ahead of schedule. A quick confirmation from you is all we need to take the next step.",
    },
  },
  {
    key: "thanks",
    match: /\b(thank|thanks|grateful|appreciate|appreciation)\b/i,
    subject: (t) => `Thank you${t ? ` for ${t}` : ""}`,
    core: {
      formal:
        "I would like to express my sincere appreciation for {topic}. Your contribution has been valuable and has made a meaningful difference to the outcome.",
      friendly:
        "I just wanted to say a big thank you for {topic}. It really made a difference, and I genuinely appreciate the time and care you put in.",
      persuasive:
        "Thank you for {topic}. The impact has been clear, and I'd welcome the chance to build on this momentum together in the coming weeks.",
    },
  },
  {
    key: "apology",
    match: /\b(sorry|apolog|delay|delayed|mistake|late|missed)\b/i,
    subject: (t) => `Apologies${t ? ` regarding ${t}` : ""}`,
    core: {
      formal:
        "Please accept my apologies regarding {topic}. I take full responsibility and have already taken steps to ensure this does not recur. I will keep you informed of progress.",
      friendly:
        "I'm really sorry about {topic}. That's on me, and I've already put a fix in place so it won't happen again. Thanks for your patience.",
      persuasive:
        "I apologise for {topic}. To make it right, I've prioritised a solution that will not only resolve the issue but improve the process overall. I'd value the opportunity to show you the result.",
    },
  },
  {
    key: "proposal",
    match: /\b(propos|pitch|offer|partnership|collaborat|budget|approval|approve|invest)\b/i,
    subject: (t) => `Proposal${t ? `: ${t}` : " for your consideration"}`,
    core: {
      formal:
        "I am pleased to submit a proposal concerning {topic}. The attached outline details the scope, expected outcomes and estimated resources. I would welcome your feedback at your earliest convenience.",
      friendly:
        "I've put together a proposal for {topic} and would love your thoughts. I've kept it short and focused on what matters most — happy to walk you through it.",
      persuasive:
        "I'd like to propose {topic}. Based on our current numbers, this could deliver measurable gains within the first quarter while keeping risk low. I'm confident it's the right move, and I'd appreciate your approval to proceed.",
    },
  },
  {
    key: "request",
    match: /\b(request|ask|need|could you|please|access|help|support|leave|time off)\b/i,
    subject: (t) => `Request${t ? `: ${t}` : ""}`,
    core: {
      formal:
        "I am writing to request {topic}. I would be grateful if you could review this at your convenience and advise on the next steps.",
      friendly:
        "I wanted to ask about {topic}. Whenever you get a moment, could you let me know if that works? Totally understand if you need a bit of time.",
      persuasive:
        "I'm requesting {topic} because it will directly help me deliver faster and with higher quality. It's a small step that will pay off quickly for the team.",
    },
  },
];

const GENERIC: Intent = {
  key: "update",
  match: /./,
  subject: (t) => (t ? capitalize(t) : "Quick update"),
  core: {
    formal:
      "I am writing regarding {topic}. Please find below a brief overview, and do not hesitate to contact me should you require further detail.",
    friendly:
      "I wanted to reach out about {topic}. Here's a quick overview — let me know if you have any questions.",
    persuasive:
      "I'm reaching out about {topic} because I see a real opportunity here. Acting on it now would put us in a much stronger position.",
  },
};

function extractRecipient(s: string): string | null {
  const named = s.match(/\b(?:manager|boss|colleague|client|director|lead|ceo|to|ask|with|email|tell|thank)\s+([A-Z][a-z]+)\b/);
  if (named?.[1] && !/^(My|Our|The|For|About|Friday|Monday|Tuesday|Wednesday|Thursday|Saturday|Sunday)$/.test(named[1])) return named[1];
  const m = s.match(/\b(?:to\s+)?(?:my|our|the)\s+(team|hr)\b/i);
  if (!m?.[1]) return null;
  const r = m[1];
  if (/^[A-Z]/.test(r) && !/^(Manager|Team|Client|Hr|Ceo|Director)$/i.test(r)) return r;
  return r.toLowerCase() === "team" ? "Team" : r.toLowerCase() === "hr" ? "HR Team" : null;
}

function extractTopic(s: string): string {
  const m = s.match(/\b(?:about|regarding|on|for|re:?)\s+(.+?)(?:[.,;!?]|\bin a\b|\bwith a\b|$)/i);
  let t = m?.[1] ?? s;
  t = t.replace(/^(write|draft|compose|create|send)\s+(an?\s+)?(email|message|note)\s*/i, "");
  t = t.replace(/^(ask|asking|tell|telling|email|thank)\s+(my|our|the)?\s*(manager|boss|team|colleague|client)?\s*([A-Z][a-z]+\s+)?(for\s+)?/, "").trim();
  return t.replace(/[.!?]+$/, "").slice(0, 90);
}

export function generateEmail(instruction: string, tone: Tone, sender: string): EmailResult {
  const s = instruction.trim();
  const intent = INTENTS.find((i) => i.match.test(s)) ?? GENERIC;
  const topic = extractTopic(s) || "the matter we discussed";
  const recipient = extractRecipient(s);
  const seed = hash(s + tone);
  const name = sender.trim() || "[Your Name]";

  const greet = {
    formal: recipient ? `Dear ${recipient},` : "Dear Sir or Madam,",
    friendly: recipient ? `Hi ${recipient},` : "Hi there,",
    persuasive: recipient ? `Hello ${recipient},` : "Hello,",
  }[tone];

  const opener = pick(
    {
      formal: ["I hope this message finds you well.", "I trust you are keeping well.", "Thank you for your time."],
      friendly: ["Hope your week is going well!", "Hope you're doing well!", "Hope all is good on your end."],
      persuasive: ["I hope you're well — I'll keep this brief.", "Thanks for taking a moment to read this.", "I know your time is valuable, so I'll get straight to the point."],
    }[tone],
    seed,
  );

  const core = intent.core[tone].replaceAll("{topic}", topic);

  const middle = pick(
    {
      formal: [
        "Should it be helpful, I can prepare supporting documentation in advance.",
        "I would be pleased to provide any additional context you may need.",
      ],
      friendly: ["Happy to share more details if that's useful.", "If it's easier, we can also talk it through quickly."],
      persuasive: [
        "To summarise the benefits: clearer alignment, faster decisions and fewer surprises later on.",
        "Teams that act early on this typically see results within weeks rather than months.",
      ],
    }[tone],
    seed >> 3,
  );

  const close = {
    formal: "I look forward to your response.\n\nKind regards,",
    friendly: "Thanks so much!\n\nBest,",
    persuasive: "I look forward to hearing your thoughts — ideally by the end of the week.\n\nBest regards,",
  }[tone];

  const subj = intent.subject(intent.key === "update" ? topic : topic.length < 60 ? topic : "");
  return {
    subject: capitalize(subj),
    body: `${greet}\n\n${opener} ${core}\n\n${middle}\n\n${close}\n${name}`,
  };
}
