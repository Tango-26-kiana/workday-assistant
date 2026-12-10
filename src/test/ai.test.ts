import { describe, expect, it } from "vitest";
import { generateEmail } from "@/lib/ai/email";
import { runResearch } from "@/lib/ai/research";
import { chatReply } from "@/lib/ai/chat";

describe("simulated AI", () => {
  it("email tones differ and include subject", () => {
    const f = generateEmail("Follow up with James about the Q3 budget", "formal", "Ana");
    const fr = generateEmail("Follow up with James about the Q3 budget", "friendly", "Ana");
    expect(f.subject.length).toBeGreaterThan(0);
    expect(f.body).not.toEqual(fr.body);
  });
  it("long text is analysed as an article", () => {
    const art = Array(8).fill("Remote teams reported a 20 percent productivity increase after adopting async updates and fewer meetings.").join(" ");
    expect(runResearch(art).mode).toBe("article");
    expect(runResearch("four-day work week").mode).toBe("topic");
  });
  it("chat follows up on previous topic", () => {
    const h = [{ id: "1", role: "user" as const, content: "Tips for a better meeting" }];
    expect(chatReply(h, "can you give an example?")).toContain("agenda");
  });
});
