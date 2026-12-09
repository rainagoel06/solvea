"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { SubjectIcon } from "@/components/ui/SubjectIcon";
import { useApp } from "@/context/AppContext";
import { subjectProgressForGrade, subjectsForGrade } from "@/lib/services/curriculum";
import { AcademicStream, Subject } from "@/lib/types";
import { cn } from "@/lib/utils";

const SUBJECT_COLORS: Record<string, { fill: string; bg: string; text: string; border: string }> = {
  Physics: { fill: "#a78bfa", bg: "bg-purple-400", text: "text-purple-600", border: "border-purple-200" },
  Chemistry: { fill: "#38bdf8", bg: "bg-sky-400", text: "text-sky-600", border: "border-sky-200" },
  Biology: { fill: "#34d399", bg: "bg-emerald-400", text: "text-emerald-600", border: "border-emerald-200" },
  Mathematics: { fill: "#60a5fa", bg: "bg-blue-400", text: "text-blue-600", border: "border-blue-200" },
  English: { fill: "#fbbf24", bg: "bg-amber-400", text: "text-amber-600", border: "border-amber-200" },
  "Computer Science": { fill: "#f472b6", bg: "bg-pink-400", text: "text-pink-600", border: "border-pink-200" },
  Accountancy: { fill: "#a3e635", bg: "bg-lime-400", text: "text-lime-600", border: "border-lime-200" },
  "Business Studies": { fill: "#c084fc", bg: "bg-purple-400", text: "text-purple-600", border: "border-purple-200" },
  Economics: { fill: "#2dd4bf", bg: "bg-teal-400", text: "text-teal-600", border: "border-teal-200" },
  History: { fill: "#818cf8", bg: "bg-indigo-400", text: "text-indigo-600", border: "border-indigo-200" },
  "Political Science": { fill: "#facc15", bg: "bg-yellow-400", text: "text-yellow-600", border: "border-yellow-200" },
  Geography: { fill: "#38bdf8", bg: "bg-sky-400", text: "text-sky-600", border: "border-sky-200" },
  Psychology: { fill: "#fb7185", bg: "bg-rose-400", text: "text-rose-600", border: "border-rose-200" },
  Sociology: { fill: "#fb923c", bg: "bg-orange-400", text: "text-orange-600", border: "border-orange-200" },
  "Social Studies": { fill: "#a78bfa", bg: "bg-purple-400", text: "text-purple-600", border: "border-purple-200" },
};

function polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function describeDonutSegment(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  startAngle: number,
  endAngle: number
) {
  const p1 = polarToCartesian(cx, cy, rOut, startAngle);
  const p2 = polarToCartesian(cx, cy, rOut, endAngle);
  const p3 = polarToCartesian(cx, cy, rIn, endAngle);
  const p4 = polarToCartesian(cx, cy, rIn, startAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOut} ${rOut} 0 ${largeArcFlag} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rIn} ${rIn} 0 ${largeArcFlag} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export function SubjectPerformanceCard() {
  const { user, onboarding, history, quizResults, topicStrengths } = useApp();
  const [hoveredSubject, setHoveredSubject] = useState<string | null>(null);

  const grade = onboarding.grade ?? 12;
  const board = onboarding.board ?? "CBSE";
  const activeStream: AcademicStream = (user.stream || onboarding.stream || "Science with Computer Science") as AcademicStream;

  const userSubjects = useMemo(
    () => subjectsForGrade(grade, activeStream, board),
    [grade, activeStream, board]
  );

  const curriculumSubjectPerformance = useMemo(() => {
    return userSubjects.map((sub: Subject) => {
      const subQuizzes = quizResults.filter((q) => q.subject === sub);
      const quizAccuracy = subQuizzes.length
        ? Math.round((subQuizzes.reduce((sum, q) => sum + q.score / q.total, 0) / subQuizzes.length) * 100)
        : 0;

      const subHistoryCount = history.filter((h) => h.analysis?.subject === sub).length;

      const subTopics = topicStrengths.filter((t) => t.subject === sub);
      const topicAccuracy = subTopics.length
        ? Math.round(
            subTopics.reduce((acc, t) => acc + (t.accuracy ?? (t.level === "Strong" ? 85 : 55)), 0) / subTopics.length
          )
        : 0;

      let scorePct = 0;
      if (subQuizzes.length > 0 && subTopics.length > 0) {
        scorePct = Math.round(quizAccuracy * 0.6 + topicAccuracy * 0.4);
      } else if (subQuizzes.length > 0) {
        scorePct = quizAccuracy;
      } else if (subTopics.length > 0) {
        scorePct = topicAccuracy;
      } else if (subHistoryCount > 0) {
        scorePct = Math.min(100, subHistoryCount * 25);
      }

      const status = scorePct >= 75 ? "Strong" : scorePct >= 50 ? "Developing" : "Needs Practice";

      return {
        subject: sub,
        score: Math.min(100, Math.max(0, scorePct)),
        quizzesTaken: subQuizzes.length,
        questionsSolved: subHistoryCount,
        status,
      };
    });
  }, [userSubjects, quizResults, history, topicStrengths]);

  const totalScoreSum = useMemo(() => {
    return curriculumSubjectPerformance.reduce((sum: number, item: { score: number }) => sum + item.score, 0);
  }, [curriculumSubjectPerformance]);

  const donutSlices = useMemo(() => {
    const gap = curriculumSubjectPerformance.length > 1 ? 2 : 0;
    const isAllZero = totalScoreSum === 0;

    return curriculumSubjectPerformance.reduce<
      {
        item: { subject: Subject; score: number; quizzesTaken: number; questionsSolved: number; status: string };
        startAngle: number;
        endAngle: number;
        nextAngle: number;
      }[]
    >((acc, item) => {
      const prevAngle = acc.length > 0 ? acc[acc.length - 1].nextAngle : 0;
      const weight = isAllZero
        ? 1 / (curriculumSubjectPerformance.length || 1)
        : Math.max(item.score, 5) / (totalScoreSum || 1);
      const sweepAngle = weight * 360;
      const startAngle = prevAngle + gap / 2;
      const endAngle = prevAngle + sweepAngle - gap / 2;
      acc.push({
        item,
        startAngle,
        endAngle: Math.max(endAngle, startAngle + 1),
        nextAngle: prevAngle + sweepAngle,
      });
      return acc;
    }, []);
  }, [curriculumSubjectPerformance, totalScoreSum]);

  const avgScore = useMemo(() => {
    if (!curriculumSubjectPerformance.length) return 0;
    return Math.round(
      curriculumSubjectPerformance.reduce((sum: number, i: { score: number }) => sum + i.score, 0) / curriculumSubjectPerformance.length
    );
  }, [curriculumSubjectPerformance]);

  const activeHoveredItem = useMemo(() => {
    if (!hoveredSubject) return null;
    return curriculumSubjectPerformance.find((i: { subject: Subject }) => i.subject === hoveredSubject) ?? null;
  }, [hoveredSubject, curriculumSubjectPerformance]);

  return (
    <Card className="flex flex-col gap-6 border border-border/80 p-6 shadow-sm rounded-2xl bg-card">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold text-ink tracking-tight">Subject Performance & Curriculum Details</h2>
            <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent border border-accent/20">
              Curriculum Breakdown
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-muted">
            Real-time subject performance and curriculum analytics for {board} Grade {grade} ({activeStream}).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="self-start rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent sm:self-auto border border-accent/15">
            {userSubjects.length} Curriculum Subjects
          </span>
        </div>
      </div>

      {/* Main Grid: Donut Chart + Static Non-Clickable Subject Details */}
      <div className="grid gap-6 lg:grid-cols-12 items-center">
        {/* Left: Donut Chart */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative p-4 bg-gradient-to-b from-card via-bg/40 to-lilac-mist/20 rounded-2xl border border-border/60">
          <div className="relative size-72 flex items-center justify-center">
            <svg viewBox="0 0 280 280" className="size-full overflow-visible drop-shadow-md">
              {donutSlices.map((slice) => {
                const isHovered = hoveredSubject === slice.item.subject;
                const rIn = isHovered ? 72 : 78;
                const rOut = isHovered ? 128 : 120;
                const pathD = describeDonutSegment(140, 140, rIn, rOut, slice.startAngle, slice.endAngle);
                const color = SUBJECT_COLORS[slice.item.subject] || { fill: "#a78bfa" };

                return (
                  <path
                    key={slice.item.subject}
                    d={pathD}
                    fill={color.fill}
                    className="transition-all duration-300"
                    style={{
                      filter: isHovered ? `drop-shadow(0 0 8px ${color.fill}80)` : "none",
                      opacity: hoveredSubject && !isHovered ? 0.45 : 1,
                    }}
                    onMouseEnter={() => setHoveredSubject(slice.item.subject)}
                    onMouseLeave={() => setHoveredSubject(null)}
                  />
                );
              })}
            </svg>

            {/* Center Donut Hub Info */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-6">
              {activeHoveredItem ? (
                <div className="flex flex-col items-center gap-1 animate-fade-in">
                  <div className="size-8 rounded-full bg-accent-soft text-accent flex items-center justify-center">
                    <SubjectIcon subject={activeHoveredItem.subject} />
                  </div>
                  <span className="text-2xl font-black text-ink">{activeHoveredItem.score}%</span>
                  <span className="text-xs font-bold text-ink truncate max-w-[120px]">{activeHoveredItem.subject}</span>
                  <span
                    className={cn(
                      "px-2 py-0.5 text-[10px] font-bold rounded-full text-white shadow-2xs",
                      activeHoveredItem.status === "Strong" && "bg-emerald-500",
                      activeHoveredItem.status === "Developing" && "bg-purple-600",
                      activeHoveredItem.status === "Needs Practice" && "bg-amber-500"
                    )}
                  >
                    {activeHoveredItem.status}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-3xl font-black text-ink tracking-tight">{avgScore}%</span>
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">Average Score</span>
                  <span className="text-[11px] font-semibold text-accent mt-0.5">
                    {curriculumSubjectPerformance.length} Subjects Total
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Static Non-Clickable Subject Detail Cards */}
        <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
          {curriculumSubjectPerformance.map((item) => {
            const isHovered = hoveredSubject === item.subject;
            const color = SUBJECT_COLORS[item.subject] || { fill: "#a78bfa", bg: "bg-purple-400", text: "text-purple-600" };
            return (
              <div
                key={item.subject}
                onMouseEnter={() => setHoveredSubject(item.subject)}
                onMouseLeave={() => setHoveredSubject(null)}
                className={cn(
                  "flex flex-col justify-between p-3.5 rounded-xl border transition-all cursor-default gap-2",
                  isHovered
                    ? "bg-accent-soft/40 border-accent/40 shadow-xs"
                    : "bg-card border-border/70"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="size-3 rounded-full shrink-0 shadow-2xs" style={{ backgroundColor: color.fill }} />
                    <div className="size-7 rounded-lg bg-lilac-mist/60 flex items-center justify-center text-ink shrink-0">
                      <SubjectIcon subject={item.subject} />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-ink truncate block">{item.subject}</span>
                      <span className="text-[10px] text-muted font-medium block">
                        {item.quizzesTaken} {item.quizzesTaken === 1 ? "Quiz" : "Quizzes"} · {item.questionsSolved} Solved
                      </span>
                    </div>
                  </div>
                  <span
                    className="px-2 py-0.5 text-xs font-extrabold rounded-lg text-white shrink-0 shadow-2xs"
                    style={{ backgroundColor: color.fill }}
                  >
                    {item.score}%
                  </span>
                </div>

                {/* Status Tag & Progress Bar */}
                <div className="flex items-center justify-between text-[11px] font-semibold text-muted mt-1">
                  <span className="text-[10px]">Progress</span>
                  <span
                    className={cn(
                      "font-extrabold text-[10px] px-2.5 py-0.5 rounded-full border shadow-2xs",
                      item.status === "Strong" && "text-emerald-900 bg-emerald-100 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200",
                      item.status === "Developing" && "text-purple-900 bg-purple-100 border-purple-300 dark:bg-purple-950 dark:text-purple-200",
                      item.status === "Needs Practice" && "text-amber-950 bg-amber-100 border-amber-300 dark:bg-amber-950 dark:text-amber-200"
                    )}
                  >
                    {item.status}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-lilac-mist/60 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${item.score}%`, backgroundColor: color.fill }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-border/60 text-xs font-extrabold">
        <div className="flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 px-3.5 py-1.5 text-emerald-900 dark:text-emerald-200 shadow-2xs">
          <span className="size-2.5 rounded-full bg-emerald-500 shrink-0" />
          <span>Strong (≥ 75%)</span>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-purple-300 bg-purple-100/80 dark:bg-purple-950/60 px-3.5 py-1.5 text-purple-900 dark:text-purple-200 shadow-2xs">
          <span className="size-2.5 rounded-full bg-purple-600 shrink-0" />
          <span>Developing (50% - 74%)</span>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100/80 dark:bg-amber-950/60 px-3.5 py-1.5 text-amber-950 dark:text-amber-200 shadow-2xs">
          <span className="size-2.5 rounded-full bg-amber-500 shrink-0" />
          <span>Needs Practice (&lt; 50%)</span>
        </div>
      </div>
    </Card>
  );
}
