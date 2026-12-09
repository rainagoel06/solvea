import React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-shimmer rounded-lg", className)} />;
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="mt-3 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-5/6" />
      <Skeleton className="mt-4 h-8 w-24" />
    </div>
  );
}

export function LoadingDots({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <span className="flex gap-1">
        <span className="size-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.2s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-accent [animation-delay:-0.1s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-accent" />
      </span>
      {label}
    </div>
  );
}
