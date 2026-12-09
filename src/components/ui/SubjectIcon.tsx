"use client";

import React from "react";
import {
  Atom,
  FlaskConical,
  Dna,
  Calculator,
  Briefcase,
  TrendingUp,
  Scale,
  Globe,
  Brain,
  Users,
  BookOpen,
  Microscope,
  Compass,
  GraduationCap,
  Code2,
  Receipt,
  Scroll,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface SubjectIconProps {
  subject: string;
  className?: string;
  variant?: "icon-only" | "badge" | "avatar";
}

export function SubjectIcon({ subject, className, variant = "icon-only" }: SubjectIconProps) {
  const norm = (subject || "").trim().toLowerCase();

  const IconComponent = (() => {
    if (norm.includes("math")) return Calculator;
    if (norm.includes("physic") || norm === "phy") return Atom;
    if (norm.includes("chem")) return FlaskConical;
    if (norm.includes("bio")) return Dna;
    if (norm.includes("computer") || norm.includes("code") || norm === "cs") return Code2;
    if (norm.includes("account") || norm.includes("finan")) return Receipt;
    if (norm.includes("business")) return Briefcase;
    if (norm.includes("econ")) return TrendingUp;
    if (norm.includes("histor")) return Scroll;
    if (norm.includes("polit") || norm.includes("civic")) return Scale;
    if (norm.includes("geogr")) return Globe;
    if (norm.includes("psych")) return Brain;
    if (norm.includes("socio")) return Users;
    if (norm.includes("english") || norm.includes("lang") || norm.includes("lit")) return BookOpen;
    if (norm.includes("science")) return Microscope;
    if (norm.includes("social")) return Compass;
    return GraduationCap;
  })();

  if (variant === "badge") {
    return (
      <span className={cn("inline-flex items-center justify-center p-1.5 rounded-lg bg-accent-soft text-accent shrink-0", className)}>
        <IconComponent className="size-4" />
      </span>
    );
  }

  if (variant === "avatar") {
    return (
      <span className={cn("inline-flex size-9 items-center justify-center rounded-xl bg-accent-soft/80 border border-accent/20 text-accent shrink-0 shadow-2xs", className)}>
        <IconComponent className="size-4.5" />
      </span>
    );
  }

  return <IconComponent className={cn("size-4 shrink-0", className)} />;
}

