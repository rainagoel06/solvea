"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Flame,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Edit3,
  BarChart2,
  Gamepad2,
  Target,
  MessageCircleQuestion,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ProgressRing } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { useApp } from "@/context/AppContext";
import { subjectProgressForGrade } from "@/lib/services/curriculum";
import { dailyChallengeFor } from "@/lib/services/puzzles";
import { AcademicStream, Board } from "@/lib/types";
import { LearningProfileModal } from "@/components/solvea/LearningProfileModal";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user, onboarding, history, quizResults, streak, xp, dailyChallengeCompletedDate } = useApp();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const grade = onboarding.grade ?? 12;
  const board: Board = onboarding.board ?? "CBSE";
  const activeStream: AcademicStream = (user.stream || onboarding.stream || "Science with Computer Science") as AcademicStream;

  const subjectProgress = subjectProgressForGrade(grade, undefined, activeStream, board);

  const challenge = dailyChallengeFor(new Date());
  const challengeDoneToday = dailyChallengeCompletedDate === new Date().toDateString();

  // Real-time Stats calculation
  const totalQuestionsAttempted = history.length;
  const quizzesCompleted = quizResults.length;

  const accuracy = quizResults.length
    ? Math.round((quizResults.reduce((sum, r) => sum + r.score / r.total, 0) / quizResults.length) * 100)
    : 0;

  // Dynamic Last Studied Subject & Topic derived from user's actual history, quiz results, or curriculum
  const lastStudied = React.useMemo(() => {
    const latestHistory = history[0];
    const latestQuiz = quizResults[0];

    let subject: string = "";
    let topic = "";
    let progress = 0;

    if (latestHistory && latestQuiz) {
      const hTime = new Date(latestHistory.createdAt).getTime();
      const qTime = new Date(latestQuiz.date).getTime();
      if (hTime >= qTime) {
        subject = latestHistory.analysis.subject;
        topic = latestHistory.analysis.topic;
        progress = 85;
      } else {
        subject = latestQuiz.subject;
        topic = latestQuiz.topic;
        progress = Math.round((latestQuiz.score / latestQuiz.total) * 100);
      }
    } else if (latestHistory) {
      subject = latestHistory.analysis.subject;
      topic = latestHistory.analysis.topic;
      progress = 75;
    } else if (latestQuiz) {
      subject = latestQuiz.subject;
      topic = latestQuiz.topic;
      progress = Math.round((latestQuiz.score / latestQuiz.total) * 100);
    } else {
      // Fallback for fresh user account
      const fallbackSubject = user.preferredSubjects[0] || subjectProgress[0]?.subject || "Mathematics";
      const sp = subjectProgress.find((s) => s.subject === fallbackSubject) || subjectProgress[0];
      const fallbackTopic = sp?.topics.find((t) => t.progress > 0) || sp?.topics[0];

      subject = fallbackSubject;
      topic = fallbackTopic?.name || "Relations and Functions";
      progress = fallbackTopic?.progress || 0;
    }

    return { subject, topic, progress };
  }, [history, quizResults, user.preferredSubjects, subjectProgress]);

  const activitiesRemaining = challengeDoneToday ? 0 : 2;

  // Real-time weekly activity dataset based on actual activity date tracking
  const weeklyData = React.useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dayName = days[d.getDay()];
      const dateStr = d.toDateString();

      const dayQuizzes = quizResults.filter(
        (r) => new Date(r.date).toDateString() === dateStr
      );
      const dayHistory = history.filter(
        (h) => new Date(h.createdAt).toDateString() === dateStr
      );

      let score = 0;
      if (dayQuizzes.length > 0) {
        score = Math.round(
          (dayQuizzes.reduce((s, q) => s + q.score / q.total, 0) / dayQuizzes.length) * 100
        );
      } else if (dayHistory.length > 0) {
        score = Math.min(100, dayHistory.length * 25);
      }

      return { day: dayName, score };
    });
  }, [quizResults, history]);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
            {greeting()}, {user.name.split(" ")[0]}!
          </h1>
          <p className="mt-1 text-muted">Welcome to your personalized learning space.</p>
        </div>

        {/* Compact Learning Profile Context Card */}
        <Card className="flex items-center gap-4 py-3 px-4 shadow-sm border-border bg-card">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">Your Learning Profile</span>
              <button
                onClick={() => setProfileModalOpen(true)}
                className="flex items-center gap-1 text-xs font-bold text-accent hover:underline ml-1"
              >
                <Edit3 className="size-3" /> Change
              </button>
            </div>
            <p className="text-sm font-extrabold text-ink mt-0.5">
              Grade {grade} · {grade >= 11 ? activeStream : "General"} · {board}
            </p>
          </div>
        </Card>
      </div>

      {/* Goal & Streak Summary */}
      <Card gradient className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center p-5">
        <div>
          <Badge tone="lilac">Today&apos;s Goal</Badge>
          <p className="mt-2 text-lg font-bold text-ink">
            {activitiesRemaining} activities remaining
          </p>
          <p className="text-sm text-muted">Complete a quiz, solve a question, or review a chapter.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 rounded-xl bg-card px-3.5 py-2 shadow-sm">
            <Flame className="size-4 text-gold" />
            <span className="text-sm font-bold text-ink">{streak} day streak</span>
          </div>
          <div className="rounded-xl bg-card px-3.5 py-2 text-sm font-bold text-ink shadow-sm">{xp} XP</div>
        </div>
      </Card>

      {/* Quick Action Hub Buttons */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Ask Solvea AI", icon: MessageCircleQuestion, href: "/ask" },
          { label: "Take a Quiz", icon: BarChart2, href: "/quiz-and-play?tab=quiz" },
          { label: "Play Puzzles", icon: Gamepad2, href: "/quiz-and-play?tab=play" },
          { label: "Practice Set", icon: Target, href: "/ask?prefill=Give+me+a+practice+problem" },
        ].map((act) => (
          <Link key={act.label} href={act.href}>
            <Card hover className="flex items-center gap-3 p-3.5 border-border hover:border-accent/40">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <act.icon className="size-4.5" />
              </span>
              <span className="text-xs font-bold text-ink">{act.label}</span>
            </Card>
          </Link>
        ))}
      </div>

      {/* Main Grid: Visual Analytics & Continue Learning */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column (2 Cols): Visual Analytics Section */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Visual Analytics Chart Card */}
          <Card className="flex flex-col gap-5 p-5 border-border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-ink text-base flex items-center gap-2">
                  <TrendingUp className="size-4 text-accent" /> Learning Analytics & Progress
                </h2>
                <p className="text-xs text-muted mt-0.5">Weekly performance tracking for Class {grade} {board}</p>
              </div>
              <Badge tone="lilac">{accuracy}% Accuracy</Badge>
            </div>

            {/* Quick Summary Stat Boxes */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-lilac-mist/40 p-3 text-center border border-border/60">
                <p className="text-xl font-extrabold text-ink">{totalQuestionsAttempted}</p>
                <p className="text-[11px] font-semibold text-muted mt-0.5">Questions Attempted</p>
              </div>
              <div className="rounded-xl bg-accent-soft/60 p-3 text-center border border-accent/20">
                <p className="text-xl font-extrabold text-accent">{accuracy}%</p>
                <p className="text-[11px] font-semibold text-muted mt-0.5">Accuracy Rate</p>
              </div>
              <div className="rounded-xl bg-lilac-mist/40 p-3 text-center border border-border/60">
                <p className="text-xl font-extrabold text-ink">{quizzesCompleted}</p>
                <p className="text-[11px] font-semibold text-muted mt-0.5">Quizzes Completed</p>
              </div>
            </div>

            {/* Weekly Quiz Accuracy Visual Bar Chart */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Weekly Quiz Accuracy %</p>
              <div className="flex items-end justify-between gap-2 h-36 pt-4 px-2 border-b border-border/80">
                {weeklyData.map((d) => (
                  <div key={d.day} className="flex flex-col items-center gap-1.5 flex-1 h-full justify-end">
                    <span className="text-[10px] font-extrabold text-ink">{d.score}%</span>
                    <div className="w-full max-w-[32px] bg-lilac-mist rounded-t-lg overflow-hidden flex flex-col justify-end h-full">
                      <div
                        className="bg-accent transition-all duration-500 rounded-t-lg"
                        style={{ height: `${d.score}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-muted">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Continue Learning & Daily Challenge */}
        <div className="flex flex-col gap-6">
          <Card gradient className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Continue Learning</p>
              <Badge tone="lilac">Last Studied</Badge>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <ProgressRing value={lastStudied.progress} size={60} strokeWidth={6} />
              <div>
                <p className="font-bold text-ink text-sm leading-tight">{lastStudied.topic}</p>
                <p className="text-xs text-muted mt-0.5">
                  {lastStudied.subject} · Class {grade}
                </p>
              </div>
            </div>
            <Link
              href={`/ask?subject=${encodeURIComponent(lastStudied.subject)}&prefill=${encodeURIComponent(
                `Help me understand ${lastStudied.topic} in ${lastStudied.subject}`
              )}`}
            >
              <Button size="sm" fullWidth className="mt-4" icon={<ArrowRight className="size-3.5" />}>
                Continue Chapter
              </Button>
            </Link>
          </Card>

          {/* Daily Challenge Card */}
          <Card className="bg-ink-gradient text-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Today&apos;s Challenge</p>
              {challengeDoneToday && <CheckCircle2 className="size-4 text-success" />}
            </div>
            <p className="mt-2 text-sm font-semibold text-white">{challenge.prompt}</p>
            <div className="mt-3 flex items-center justify-between text-xs font-semibold text-white/80">
              <span>+{challenge.xp} XP</span>
              <span>{challenge.difficulty}</span>
            </div>
            <Link href="/quiz-and-play?tab=play">
              <Button size="sm" variant="secondary" fullWidth className="mt-4">
                {challengeDoneToday ? "View Play & Learn" : "Take the Challenge"}
              </Button>
            </Link>
          </Card>
        </div>
      </div>

      {/* Learning Profile Modal */}
      <LearningProfileModal open={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
    </div>
  );
}
