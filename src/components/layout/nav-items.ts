import {
  BarChart3,
  Bookmark,
  Gamepad2,
  Home,
  MessageCircleQuestion,
  NotebookPen,
  Search,
  Settings,
} from "lucide-react";

export const primaryNav = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/ask", label: "Ask Solvea", icon: MessageCircleQuestion },
  { href: "/quiz-and-play", label: "Quiz & Play", icon: Gamepad2 },
  { href: "/notes", label: "My Notes", icon: NotebookPen },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/library", label: "My Library", icon: Bookmark },
];

export const secondaryNav = [
  { href: "/settings", label: "Settings", icon: Settings },
];

export const bottomNavMobile = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/ask", label: "Ask", icon: MessageCircleQuestion },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/quiz-and-play", label: "Quiz & Play", icon: Gamepad2 },
  { href: "/progress", label: "Progress", icon: BarChart3 },
];

export const settingsNav = { href: "/settings", label: "Settings", icon: Settings };


