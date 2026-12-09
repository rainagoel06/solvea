import React from "react";
import { cn } from "@/lib/utils";

type Tone = "lilac" | "success" | "warning" | "danger" | "ink" | "neutral";

const toneClasses: Record<Tone, string> = {
  lilac: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  ink: "bg-ink text-white",
  neutral: "bg-lilac-mist text-muted",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: "Easy" | "Medium" | "Hard" }) {
  const tone: Tone = difficulty === "Easy" ? "success" : difficulty === "Medium" ? "warning" : "danger";
  return <Badge tone={tone}>{difficulty}</Badge>;
}
