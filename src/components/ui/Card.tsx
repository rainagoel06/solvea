import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  gradient?: boolean;
  hover?: boolean;
}

export function Card({ gradient, hover, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5",
        gradient && "bg-card-gradient",
        hover && "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5 cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
