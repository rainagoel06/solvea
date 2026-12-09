import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2 shrink-0", className)}>
      <span className="flex size-8 items-center justify-center rounded-xl bg-ink-gradient text-white">
        <Sparkles className="size-4" />
      </span>
      <span className="text-lg font-extrabold tracking-tight text-ink">Solvea</span>
    </Link>
  );
}
