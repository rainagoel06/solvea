"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useApp } from "@/context/AppContext";

const links = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const { isAuthenticated } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "text-sm font-medium text-muted transition-colors hover:text-ink",
                pathname === l.href && "text-ink font-semibold"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center md:flex">
          <Link href={isAuthenticated ? "/dashboard" : "/login"}>
            <Button size="sm" className="px-5 font-bold">
              Sign In
            </Button>
          </Link>
        </div>
        <button
          className="rounded-lg p-2 text-ink md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="animate-fade-in border-t border-border bg-card px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-1.5 text-sm font-medium text-ink"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col">
              <Link href={isAuthenticated ? "/dashboard" : "/login"} onClick={() => setOpen(false)}>
                <Button fullWidth size="sm" className="font-bold">
                  Sign In
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
