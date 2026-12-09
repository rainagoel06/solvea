"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Flame,
  Lightbulb,
  ListChecks,
  Trophy,
  Zap,
  Gamepad2,
  ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useApp } from "@/context/AppContext";
import { SubjectPerformanceCard } from "@/components/solvea/SubjectPerformanceCard";
import { subjectsForGrade } from "@/lib/services/curriculum";
import { formatDate, cn } from "@/lib/utils";
import { nextLevelInfo } from "@/lib/services/gamification";
import { AcademicStream } from "@/lib/types";

export default function ProgressPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab: "overview" | "subjects" = searchParams.get("tab") === "subjects" ? "subjects" : "overview";
  const setActiveTab = (tab: "overview" | "subjects") => {
    router.replace(`/progress?tab=${tab}`, { scroll: false });
  };

  const { user, onboarding, history, quizResults, xp, streak, level, topicStrengths } = useApp();
  const grade = onboarding.grade ?? 12;
  const activeStream: AcademicStream = (user.stream || onboarding.stream || "Science with Computer Science") as AcademicStream;

  const { next, remaining } = nextLevelInfo(xp);

  const [showAllTopics, setShowAllTopics] = useState(false);

  // Curriculum-aware topic filtering (Requirement 9)
  const userSubjects = useMemo(
    () => subjectsForGrade(grade, activeStream, onboarding.board),
    [grade, activeStream, onboarding.board]
  );

  const userSubjectSet = useMemo(() => new Set(userSubjects), [userSubjects]);

  const curriculumTopicStrengths = useMemo(() => {
    return topicStrengths.filter((t) => userSubjectSet.has(t.subject));
  }, [topicStrengths, userSubjectSet]);

  // Priority sorting: 1. Needs Practice, 2. Developing, 3. Strong (Requirement 8)
  const sortedTopics = useMemo(() => {
    const priorityMap: Record<string, number> = {
      "Needs Practice": 1,
      Developing: 2,
      Strong: 3,
    };

    return [...curriculumTopicStrengths].sort((a, b) => {
      const pA = priorityMap[a.level] ?? 4;
      const pB = priorityMap[b.level] ?? 4;
      if (pA !== pB) return pA - pB;
      return (a.accuracy ?? 0) - (b.accuracy ?? 0);
    });
  }, [curriculumTopicStrengths]);

  const displayedTopics = showAllTopics ? sortedTopics : sortedTopics.slice(0, 5);

  const strongCount = curriculumTopicStrengths.filter((t) => t.level === "Strong").length;
  const developingCount = curriculumTopicStrengths.filter((t) => t.level === "Developing").length;
  const needsPracticeCount = curriculumTopicStrengths.filter((t) => t.level === "Needs Practice").length;

  const weakTopic = curriculumTopicStrengths.find((t) => t.level === "Needs Practice");

  const accuracy = quizResults.length
    ? Math.round(
        (quizResults.reduce((s, r) => s + r.score / r.total, 0) / quizResults.length) * 100
      )
    : 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Progress & Learning Hub</h1>
        <p className="mt-1 text-muted">Track your subjects, stream curriculum, topic completion, mastery, and performance analytics.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("overview")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
            activeTab === "overview"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <BarChart3 className="size-4" />
          Overview & Performance
        </button>
        <button
          onClick={() => setActiveTab("subjects")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
            activeTab === "subjects"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <BookOpen className="size-4" />
          Subjects & Curriculum
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <>
          {/* Metrics Overview */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "XP", value: xp, icon: Zap },
              { label: "Streak", value: `${streak}d`, icon: Flame },
              { label: "Questions Solved", value: history.length, icon: ListChecks },
              { label: "Topics Practiced", value: curriculumTopicStrengths.length, icon: BarChart3 },
              { label: "Quiz Accuracy", value: `${accuracy}%`, icon: Trophy },
            ].map((s) => (
              <Card key={s.label} className="flex flex-col items-center gap-1.5 text-center">
                <s.icon className="size-4 text-accent" />
                <p className="text-xl font-extrabold text-ink">{s.value}</p>
                <p className="text-xs font-medium text-muted">{s.label}</p>
              </Card>
            ))}
          </div>

          <Card gradient className="flex items-center justify-between">
            <div>
              <Badge tone="lilac">{level}</Badge>
              <p className="mt-2 text-sm text-ink">
                {next ? (
                  <>
                    <span className="font-bold">{remaining} XP</span> to reach <span className="font-bold">{next}</span>
                  </>
                ) : (
                  "You've reached the highest level — Master!"
                )}
              </p>
            </div>

            {/* Quick Link to Puzzles */}
            <Link href="/quiz-and-play?tab=play">
              <Button size="sm" variant="secondary" icon={<Gamepad2 className="size-4" />}>
                Puzzle Zone
              </Button>
            </Link>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2 items-start">
            {/* COMPACT TOPIC MASTERY SECTION */}
            <div className="flex flex-col gap-3">
              {/* 1. Section Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-ink">Topic Mastery</h2>
                  <p className="text-xs text-muted mt-0.5">Your performance across topics</p>
                </div>
                {sortedTopics.length > 5 && (
                  <button
                    onClick={() => setShowAllTopics((prev) => !prev)}
                    className="text-xs font-bold text-accent hover:underline flex items-center gap-1 transition-colors"
                  >
                    {showAllTopics ? "Show top 5" : `View all (${sortedTopics.length})`}
                  </button>
                )}
              </div>

              {/* 2. Summary Row */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 py-2 px-3 rounded-xl bg-card border border-border/80 text-xs shadow-2xs">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-success shrink-0" />
                  <span className="text-muted font-medium">Strong</span>
                  <span className="font-extrabold text-ink text-sm">{strongCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-warning shrink-0" />
                  <span className="text-muted font-medium">Developing</span>
                  <span className="font-extrabold text-ink text-sm">{developingCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-danger shrink-0" />
                  <span className="text-muted font-medium">Needs Practice</span>
                  <span className="font-extrabold text-ink text-sm">{needsPracticeCount}</span>
                </div>
              </div>

              {/* 3. Compact Topic List */}
              {sortedTopics.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center bg-card/50">
                  <p className="text-sm font-bold text-ink">No topic activity yet</p>
                  <p className="text-xs text-muted mt-1">Start solving questions to build your topic mastery.</p>
                  <Link href="/quiz-and-play?tab=quiz">
                    <Button size="sm" variant="outline" className="mt-3">
                      Take a Quiz
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-border/60 rounded-xl bg-card border border-border/80 overflow-hidden shadow-2xs">
                  {displayedTopics.map((t) => {
                    const accuracyPct = t.accuracy ?? (t.level === "Strong" ? 85 : t.level === "Developing" ? 65 : 35);
                    return (
                      <Link
                        key={t.topic}
                        href={`/quiz-and-play?tab=quiz&subject=${encodeURIComponent(t.subject)}&topic=${encodeURIComponent(t.topic)}`}
                        className="group flex items-center justify-between py-2.5 px-3.5 hover:bg-lilac-mist/40 transition-colors cursor-pointer min-h-[54px]"
                      >
                        <div className="min-w-0 flex-1 pr-3">
                          <p className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate">
                            {t.topic}
                          </p>
                          <p className="text-xs text-muted mt-0.5">{t.subject}</p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {/* Mini Progress Indicator */}
                          <div className="hidden sm:flex items-center gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-lilac-mist overflow-hidden">
                              <div
                                className={cn(
                                  "h-full transition-all duration-300 rounded-full",
                                  t.level === "Strong" && "bg-success",
                                  t.level === "Developing" && "bg-warning",
                                  t.level === "Needs Practice" && "bg-danger"
                                )}
                                style={{ width: `${accuracyPct}%` }}
                              />
                            </div>
                          </div>

                          {/* Status Pill Badge */}
                          <span
                            className={cn(
                              "px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight border",
                              t.level === "Strong" && "bg-success-soft/80 text-success border-success/30",
                              t.level === "Developing" && "bg-warning-soft/80 text-warning border-warning/30",
                              t.level === "Needs Practice" && "bg-danger-soft/80 text-danger border-danger/30"
                            )}
                          >
                            {t.level}
                          </span>

                          <ChevronRight className="size-4 text-muted/50 group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quiz performance */}
            <Card>
              <h2 className="font-bold text-ink">Quiz Performance</h2>
              <div className="mt-4 flex flex-col divide-y divide-border">
                {quizResults.slice(0, 5).map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-2.5 first:pt-0">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {r.subject} · {r.topic}
                      </p>
                      <p className="text-xs text-muted">
                        {r.quizType} · {r.difficulty} · {formatDate(r.date)}
                      </p>
                    </div>
                    <Badge tone={r.score / r.total >= 0.8 ? "success" : r.score / r.total >= 0.5 ? "warning" : "danger"}>
                      {r.score}/{r.total}
                    </Badge>
                  </div>
                ))}
                {quizResults.length === 0 && <p className="py-4 text-sm text-muted">No quizzes taken yet.</p>}
              </div>
            </Card>
          </div>

          {/* Learning Insight */}
          <Card className="bg-accent-soft flex flex-col justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent">
                <Lightbulb className="size-3.5" /> Learning Insight
              </p>
              <p className="mt-2 text-sm text-ink">
                {weakTopic
                  ? `Your recent quizzes show that ${weakTopic.topic} (${weakTopic.subject}) needs more practice. A few focused questions will help!`
                  : "You're keeping a solid, consistent pace across your topics. Keep it up!"}
              </p>
            </div>
            {weakTopic && (
              <Link href="/quiz-and-play?tab=quiz">
                <Button size="sm" className="mt-3">
                  Practice {weakTopic.topic}
                </Button>
              </Link>
            )}
          </Card>
        </>
      )}

      {/* Subjects & Curriculum Tab */}
      {activeTab === "subjects" && (
        <div className="flex flex-col gap-6">
          <SubjectPerformanceCard />
        </div>
      )}
    </div>
  );
}
