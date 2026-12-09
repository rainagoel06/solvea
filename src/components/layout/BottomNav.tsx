"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { bottomNavMobile } from "./nav-items";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/progress") return pathname === "/progress" || pathname.startsWith("/learn");
    if (href === "/quiz-and-play") return pathname === "/quiz-and-play" || pathname.startsWith("/quiz") || pathname.startsWith("/play");
    if (href === "/library") return pathname === "/library" || pathname.startsWith("/history") || pathname.startsWith("/saved");
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-card/95 px-2 py-2 backdrop-blur-md lg:hidden">
      {bottomNavMobile.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-muted transition-colors",
            isActive(item.href) && "text-ink"
          )}
        >
          <item.icon className={cn("size-5", isActive(item.href) && "text-accent")} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
