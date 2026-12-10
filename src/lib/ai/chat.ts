import { hash, keywords, pick } from "./text";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Topic {
  key: string;
  label: string;
  match: RegExp;
  answers: string[];
  more: string;
  example: string;
}

const TOPICS: Topic[] = [
  {
    key: "priorit",
    label: "prioritisation",
    match: /\b(priorit|overwhelm|too much|to-?do|tasks?|workload|deadline|busy)\b/i,
    answers: [
      "When everything feels urgent, a quick triage helps:\n\n1. **List everything** on your plate — get it out of your head.\n2. **Sort with the Eisenhower matrix**: urgent & important (do now), important but not urgent (schedule), urgent but not important (delegate), neither (drop).\n3. **Pick your top 3** for today. Anything beyond that is a bonus.\n4. **Protect a focus block** of 60–90 minutes for the most important item, ideally in the morning.\n\nIf deadlines genuinely conflict, flag it early to your manager with a proposed order — that's far better received than a missed deadline.",
    ],
    more: "A few extra techniques that pair well with this:\n\n- **Time-boxing**: give each task a fixed slot in your calendar so it can't sprawl.\n- **The 2-minute rule**: if something takes under two minutes, do it immediately.\n- **Weekly review**: every Friday, spend 15 minutes reviewing what moved and what didn't, and set next week's top priorities.",
    example: "For example, say you have a client report due tomorrow, a team meeting to prepare for, 40 unread emails and a training module. The report is urgent & important — do it first. Meeting prep is important — schedule 30 minutes after lunch. Most emails can be batched into one 20-minute slot. The training module can move to next week.",
  },
  {
    key: "meeting",
    label: "meetings",
    match: /\b(meeting|agenda|standup|stand-up|minutes|facilitat)\b/i,
    answers: [
      "To make meetings genuinely useful:\n\n- **Start with the outcome**: write one sentence stating what decision or output the meeting must produce.\n- **Share an agenda 24h ahead** with time allocations per item.\n- **Invite only who's needed** — others can read the notes.\n- **Assign roles**: facilitator, note-taker, timekeeper.\n- **End with actions**: each with an owner and a due date.\n\nAnd consider whether it needs to be a meeting at all — many status updates work better as a short written async update.",
    ],
    more: "To go further, try a 25- or 50-minute default length instead of 30/60 so people get breathing room between calls, and run a quick 'keep / drop / change' retro on your recurring meetings once a quarter.",
    example: "Here's a simple agenda template:\n\n**Goal:** Decide on Q3 launch date\n1. Context recap (5 min) — Alex\n2. Options & trade-offs (15 min) — Priya\n3. Decision & owners (5 min) — All\n\n**Pre-read:** Launch readiness doc",
  },
  {
    key: "feedback",
    label: "giving feedback",
    match: /\b(feedback|review|performance|critici|appraisal|underperform)\b/i,
    answers: [
      "A reliable framework for feedback is **SBI — Situation, Behaviour, Impact**:\n\n- **Situation**: when and where it happened.\n- **Behaviour**: what the person specifically did (observable, not assumed intent).\n- **Impact**: the effect it had on you, the team or the work.\n\nThen pause and ask for their perspective. Keep it private for critical feedback, timely (within a few days), and balance it with genuine recognition of what's going well.",
    ],
    more: "A couple of other tips: avoid stacking too many points in one conversation (one or two is plenty), agree on a concrete next step together, and follow up in a week or two to acknowledge progress.",
    example: "Example: \"In yesterday's client call (situation), you interrupted the client a few times while they were explaining their requirements (behaviour). I think it made them feel unheard, and we missed some details we needed (impact). How did you feel the call went?\"",
  },
  {
    key: "conflict",
    label: "workplace conflict",
    match: /\b(conflict|disagree|argument|difficult (colleague|coworker|person)|tension|toxic|rude)\b/i,
    answers: [
      "Handling conflict with a colleague works best when you:\n\n1. **Cool down first** — avoid responding in the moment if emotions are high.\n2. **Talk privately**, ideally face to face or on video.\n3. **Focus on the issue, not the person**: \"I noticed…\" rather than \"You always…\".\n4. **Listen to understand** — summarise their view back to them.\n5. **Find shared goals** and agree on one concrete change each.\n\nIf it persists or involves harassment, document specifics and involve your manager or HR.",
    ],
    more: "It can also help to assume positive intent at first — many conflicts come from mismatched expectations rather than bad faith. Clarifying roles and responsibilities in writing often prevents repeat issues.",
    example: "You might open with: \"Hey, I wanted to talk about how the handover went on the Q2 report. I think we had different expectations about the deadline, and I'd like us to find a way that works for both of us.\"",
  },
  {
    key: "present",
    label: "presentations",
    match: /\b(present|presentation|slides?|deck|pitch|public speaking)\b/i,
    answers: [
      "For a strong presentation:\n\n- **Lead with the key message** — state your conclusion in the first minute.\n- **Structure in threes**: problem, insight, recommendation.\n- **One idea per slide**, minimal text, a clear headline that reads like a sentence.\n- **Use data sparingly** and highlight the one number that matters.\n- **Rehearse out loud** at least twice, and time yourself.\n- **Prepare for questions** by listing the three hardest ones you could get.",
    ],
    more: "To handle nerves, slow down your first 30 seconds deliberately and make eye contact with a friendly face. Ending with a clear ask (\"We need approval for X by Friday\") makes your presentation far more actionable.",
    example: "A good slide headline: \"Onboarding time dropped 32% after the new checklist\" — rather than just \"Onboarding Results\".",
  },
  {
    key: "focus",
    label: "focus and productivity",
    match: /\b(focus|productiv|distract|procrastinat|concentrat|deep work|efficien)\b/i,
    answers: [
      "Some proven ways to improve focus at work:\n\n- **Pomodoro**: 25 minutes of focused work, 5-minute break; longer break after four rounds.\n- **Batch shallow work** like emails and messages into 2–3 fixed slots per day.\n- **Turn off notifications** during focus blocks and set a status like \"Heads down until 11:00\".\n- **Plan tomorrow today**: end each day by choosing your first task for the morning.\n- **Match energy to tasks**: do demanding work when you're sharpest.",
    ],
    more: "If procrastination is the issue, try shrinking the first step until it feels trivial — \"open the doc and write one bullet\". Starting is usually the hardest part; momentum follows.",
    example: "A sample day: 9:00–10:30 deep work on the proposal, 10:30 emails & Slack, 11:00–12:00 meetings, 13:00–14:30 second focus block, 16:30 emails & plan tomorrow.",
  },
  {
    key: "remote",
    label: "remote work",
    match: /\b(remote|hybrid|work from home|wfh|async|distributed)\b/i,
    answers: [
      "To work well remotely or in a hybrid team:\n\n- **Default to written, async communication** for updates, and reserve calls for discussion and decisions.\n- **Over-communicate status** — a short daily or weekly update builds trust.\n- **Set clear working hours** and share them with your team.\n- **Create a dedicated workspace** and a start/end ritual to separate work from home.\n- **Make time for connection**: informal virtual coffees matter more than they seem.",
    ],
    more: "For teams across time zones, agree on a few overlap hours for live collaboration and document decisions in a shared space so nobody is blocked waiting for replies.",
    example: "A quick async update format: **Yesterday:** finished the API docs. **Today:** reviewing Sam's PR, starting test plan. **Blockers:** need access to staging.",
  },
  {
    key: "burnout",
    label: "stress and wellbeing",
    match: /\b(burn ?out|stress|exhaust|tired|anxious|anxiety|work-life|balance|mental health)\b/i,
    answers: [
      "I'm sorry you're dealing with that — it's more common than people admit. A few steps that can help:\n\n- **Name what's draining you**: workload, unclear expectations, lack of control, or relationships.\n- **Talk to your manager** about specific adjustments rather than general stress.\n- **Set boundaries** — e.g. no emails after a certain hour, and real lunch breaks.\n- **Recover deliberately**: sleep, movement and time offline make a measurable difference.\n\nIf you're feeling persistently overwhelmed, please consider reaching out to your organisation's employee assistance programme or a healthcare professional.",
    ],
    more: "It may help to track your energy for a week — noting which tasks and meetings leave you drained versus energised. That gives you concrete evidence to discuss changes with your manager.",
    example: "You could say to your manager: \"I want to keep delivering well, but I'm currently stretched across four projects. Could we agree which two are the priority this month?\"",
  },
  {
    key: "negotiat",
    label: "negotiation and pay",
    match: /\b(negotiat|raise|salary|promotion|pay rise|compensation)\b/i,
    answers: [
      "To prepare for a raise or promotion conversation:\n\n1. **Gather evidence**: specific achievements, metrics and positive feedback from the past 6–12 months.\n2. **Research the market** rate for your role and location.\n3. **Pick the right moment** — ideally around review cycles or after a clear win.\n4. **Make a clear ask**: a specific number or title, not \"something more\".\n5. **Be ready for a 'not yet'**: ask what you'd need to achieve, and by when.",
    ],
    more: "Practise the conversation out loud beforehand, and keep the tone collaborative — frame it around the value you bring and where you want to grow within the company.",
    example: "\"Over the last year I've led the migration project, which cut hosting costs by 18%, and I've taken on mentoring two new hires. Based on that and market data for similar roles, I'd like to discuss moving my salary to £58,000.\"",
  },
  {
    key: "email",
    label: "workplace emails",
    match: /\b(email|e-mail|message|reply|respond|inbox)\b/i,
    answers: [
      "For clear, effective workplace emails:\n\n- **Specific subject line** — e.g. \"Decision needed: vendor choice by Thu\".\n- **Lead with the ask** in the first sentence or two.\n- **Keep it scannable**: short paragraphs, bullets for options.\n- **One email, one topic** — it makes follow-up much easier.\n- **Close with a clear next step** and deadline.\n\nTip: for a full draft, the Email Generator in the sidebar can write one for you in different tones.",
    ],
    more: "For inbox management, try processing email at set times, using folders like 'Action', 'Waiting' and 'Reference', and archiving aggressively.",
    example: "Subject: Decision needed: design option by Thursday\n\nHi Maria, could you pick between options A and B for the homepage by Thursday? A is faster to build; B tests better with users. Mockups attached. Thanks!",
  },
];

const GREETING = /^(hi|hello|hey|good (morning|afternoon|evening)|yo)\b/i;
const THANKS = /\b(thanks|thank you|cheers|appreciate)\b/i;
const MORE = /\b(more|elaborate|expand|go on|tell me more|other tips|anything else|what else)\b/i;
const EXAMPLE = /\b(example|sample|template|show me|e\.g|instance)\b/i;

export function chatReply(history: ChatMessage[], input: string): string {
  const text = input.trim();
  const seed = hash(text + history.length);
  const lastTopicKey = [...history]
    .reverse()
    .map((m) => (m.role === "user" ? TOPICS.find((t) => t.match.test(m.content)) : undefined))
    .find(Boolean);
  const current = TOPICS.find((t) => t.match.test(text));

  if (GREETING.test(text) && text.split(/\s+/).length <= 4)
    return pick(
      [
        "Hello! I'm your workplace assistant. I can help with prioritising tasks, running meetings, giving feedback, handling conflict, presentations and more. What are you working on today?",
        "Hi there! What can I help you with at work today — planning, communication, or something else?",
      ],
      seed,
    );

  if (THANKS.test(text) && text.split(/\s+/).length <= 6)
    return pick(
      [
        "You're welcome! Let me know if you'd like to go deeper on anything.",
        "Glad that helped. Anything else on your plate I can help with?",
      ],
      seed,
    );

  if (!current && lastTopicKey && EXAMPLE.test(text)) return lastTopicKey.example;
  if (!current && lastTopicKey && MORE.test(text)) return lastTopicKey.more;

  if (current) {
    const base = pick(current.answers, seed);
    const followUp =
      lastTopicKey && lastTopicKey.key !== current.key
        ? `\n\nThis also connects to what we discussed about ${lastTopicKey.label} — tackling both together tends to work better than in isolation.`
        : "\n\nWould you like an example, or more detail on any of these points?";
    return EXAMPLE.test(text) ? `${base}\n\n${current.example}` : base + followUp;
  }

  const keys = keywords(text, 3);
  const subject = keys.length ? keys.join(", ") : "this";
  if (lastTopicKey && text.split(/\s+/).length < 8)
    return `Building on our conversation about ${lastTopicKey.label}: ${lastTopicKey.more}`;
  return `Good question. Here's a structured way to approach ${subject}:\n\n1. **Clarify the goal** — what does a good outcome look like, and by when?\n2. **Identify stakeholders** — who is affected, and who needs to be involved or informed?\n3. **Outline options** — list two or three approaches with their main trade-offs.\n4. **Decide and act** — pick one, set a small first step, and schedule a check-in.\n\nIf you share a bit more context (your role, the team or the deadline), I can give you more specific advice.`;
}
