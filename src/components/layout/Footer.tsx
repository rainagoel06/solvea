import React from "react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row">
        <Logo />
        <p className="text-sm text-muted">Understand. Solve. Learn.</p>
        <p className="text-xs text-muted">© {new Date().getFullYear()} Solvea. All rights reserved.</p>
      </div>
    </footer>
  );
}
