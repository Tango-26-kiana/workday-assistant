import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { ChatMessage } from "@/lib/ai/chat";
import type { EmailResult, Tone } from "@/lib/ai/email";
import type { ResearchResult } from "@/lib/ai/research";

interface EmailState { instruction: string; tone: Tone; sender: string; result: EmailResult | null }
interface ResearchState { input: string; result: ResearchResult | null }

interface Session {
  email: EmailState;
  setEmail: Dispatch<SetStateAction<EmailState>>;
  research: ResearchState;
  setResearch: Dispatch<SetStateAction<ResearchState>>;
  chat: ChatMessage[];
  setChat: Dispatch<SetStateAction<ChatMessage[]>>;
}

const Ctx = createContext<Session | null>(null);

// In-memory only: everything resets when the tab is closed or reloaded.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<EmailState>({ instruction: "", tone: "formal", sender: "", result: null });
  const [research, setResearch] = useState<ResearchState>({ input: "", result: null });
  const [chat, setChat] = useState<ChatMessage[]>([]);
  return <Ctx.Provider value={{ email, setEmail, research, setResearch, chat, setChat }}>{children}</Ctx.Provider>;
}

export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession outside SessionProvider");
  return s;
}
