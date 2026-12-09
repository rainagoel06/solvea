"use client";

import React from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { initials } from "@/lib/utils";
import { Logo } from "./Logo";

export function AppTopbar({ title }: { title?: string }) {
  const { user, xp, streak } = useApp();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg/90 px-4 py-3 backdrop-blur-md lg:hidden">
      <Logo href="/dashboard" />
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">
          <Flame className="size-3.5 text-gold" />
          {streak}
        </span>
        <span className="rounded-full bg-lilac-mist px-2.5 py-1 text-xs font-bold text-ink">{xp} XP</span>
        <Link
          href="/profile"
          className="flex size-8 items-center justify-center rounded-full bg-ink-gradient text-xs font-bold text-white"
        >
          {initials(user.name)}
        </Link>
      </div>
      {title && <span className="sr-only">{title}</span>}
    </header>
  );
}
