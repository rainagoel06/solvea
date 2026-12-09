"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Flame, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { primaryNav, settingsNav } from "./nav-items";
import { cn, initials } from "@/lib/utils";
import { useApp } from "@/context/AppContext";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { xp, streak, level, user, logout } = useApp();

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/progress") return pathname === "/progress" || pathname.startsWith("/learn");
    if (href === "/quiz-and-play") return pathname === "/quiz-and-play" || pathname.startsWith("/quiz") || pathname.startsWith("/play");
    if (href === "/library") return pathname === "/library" || pathname.startsWith("/history") || pathname.startsWith("/saved");
    return pathname === href || pathname.startsWith(href + "/");
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-card px-4 py-6 lg:flex">
      <Logo className="px-2" />

      <div className="mt-6 flex items-center gap-3 rounded-2xl bg-accent-soft px-3 py-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-ink text-white">
          <Flame className="size-4 text-gold" />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">{streak} day streak</p>
          <p className="text-xs text-muted">
            {xp} XP · {level}
          </p>
        </div>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
        {primaryNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-lilac-mist hover:text-ink",
              isActive(item.href) && "bg-ink text-white hover:bg-ink hover:text-white"
            )}
          >
            <item.icon className="size-4.5" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-2 flex flex-col gap-1 border-t border-border pt-3">
        <Link
          href={settingsNav.href}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-lilac-mist hover:text-ink",
            isActive(settingsNav.href) && "bg-ink text-white hover:bg-ink hover:text-white"
          )}
        >
          <settingsNav.icon className="size-4.5" />
          {settingsNav.label}
        </Link>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="size-4.5" />
          Logout
        </button>

        {user && (
          <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-border/80 bg-bg px-3 py-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
              {initials(user.name || "U")}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-ink">{user.name}</p>
              <p className="truncate text-[10px] text-muted">{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

