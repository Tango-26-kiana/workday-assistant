import { LayoutDashboard, Mail, MessagesSquare, Search } from "lucide-react";

export const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, desc: "Overview of your workspace" },
  { to: "/email", label: "Email Generator", icon: Mail, desc: "Draft professional emails in seconds" },
  { to: "/research", label: "Research Assistant", icon: Search, desc: "Summaries, insights and recommendations" },
  { to: "/chat", label: "Workplace Chat", icon: MessagesSquare, desc: "Ask anything about work" },
] as const;
