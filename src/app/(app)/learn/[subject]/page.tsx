"use client";

import React from "react";
import { SubjectPerformanceCard } from "@/components/solvea/SubjectPerformanceCard";

export default function SubjectPage() {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto w-full">
      <SubjectPerformanceCard />
    </div>
  );
}
