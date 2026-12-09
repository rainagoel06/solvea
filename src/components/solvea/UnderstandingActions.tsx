"use client";

import React from "react";
import { HelpCircle, Lightbulb, Repeat, Sparkles } from "lucide-react";
import { UnderstandingNote } from "@/lib/types";
import { Chip } from "@/components/ui/Chip";

const actions: { kind: UnderstandingNote["kind"]; label: string; icon: React.ElementType }[] = [
  { kind: "explain", label: "Explain this", icon: HelpCircle },
  { kind: "simplify", label: "Simplify", icon: Sparkles },
  { kind: "method", label: "Another method", icon: Repeat },
  { kind: "why", label: "Why?", icon: Lightbulb },
];

export function UnderstandingActions({
  onAction,
  activeKinds,
}: {
  onAction: (kind: UnderstandingNote["kind"]) => void;
  activeKinds: UnderstandingNote["kind"][];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((a) => (
        <Chip key={a.kind} active={activeKinds.includes(a.kind)} onClick={() => onAction(a.kind)}>
          <a.icon className="mr-1 inline size-3.5" />
          {a.label}
        </Chip>
      ))}
    </div>
  );
}
