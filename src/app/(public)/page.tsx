import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  LayoutGrid,
  MessageCircleQuestion,
  BarChart3,
  Dumbbell,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressRing } from "@/components/ui/ProgressBar";

const journey = [
  { label: "Learn", icon: BookOpen },
  { label: "Ask", icon: MessageCircleQuestion },
  { label: "Practice", icon: Dumbbell },
  { label: "Play", icon: Gamepad2 },
  { label: "Quiz", icon: LayoutGrid },
  { label: "Progress", icon: BarChart3 },
];

const boards = ["CBSE", "ICSE / ISC", "State Board", "IB", "Cambridge", "NIOS"];

const steps = [
  {
    title: "Choose your board & grade",
    body: "Tell Solvea what you study once, and every explanation, example and question is matched to your curriculum.",
  },
  {
    title: "Learn topic by topic",
    body: "Each topic walks you through Learn, Example, Try It, a mini challenge and a quick quiz — in that order.",
  },
  {
    title: "Ask, practice, play, improve",
    body: "Stuck on homework? Ask Solvea. Want to sharpen a weak topic? Practice, play a puzzle, or take a quiz — Solvea tracks it all.",
  },
];

const features = [
  {
    icon: MessageCircleQuestion,
    title: "Ask Solvea anything",
    body: "Type a question, snap a photo, or upload a PDF — get a step-by-step solution, not just an answer.",
  },
  {
    icon: BookOpen,
    title: "Curriculum-matched learning",
    body: "Subjects and topics built around your board and grade, from Grade 1 to Grade 12.",
  },
  {
    icon: LayoutGrid,
    title: "Quiz Centre",
    body: "Quick, topic, mixed, revision or exam-mode quizzes with instant, honest feedback.",
  },
  {
    icon: Gamepad2,
    title: "Play & Learn",
    body: "Number patterns, code puzzles, word games — learning that feels like a challenge, not a chore.",
  },
  {
    icon: BarChart3,
    title: "Real progress tracking",
    body: "XP, streaks and subject mastery that actually reflect what you've learned.",
  },
  {
    icon: Sparkles,
    title: "Explanations that adapt",
    body: "Simple, Standard or Detailed — Solvea adjusts language to your grade automatically.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-hero-gradient">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <Badge tone="lilac" className="mb-5">
              Understand. Solve. Learn.
            </Badge>
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Learning made smarter — and more fun.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-lg">
              Learn concepts, solve homework, practice questions, take quizzes
              and improve — all in one place, matched to your board and grade.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup">
                <Button size="lg" icon={<ArrowRight className="size-4" />} className="flex-row-reverse">
                  Get Started
                </Button>
              </Link>
              <Link href="/features">
                <Button size="lg" variant="outline">
                  Explore Solvea
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                Built for
              </span>
              {boards.map((b) => (
                <span
                  key={b}
                  className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-ink shadow-sm"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          <Card className="relative overflow-hidden bg-card-gradient p-6 shadow-xl shadow-lilac-dark/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Mathematics · Grade 8</p>
                <p className="mt-1 text-lg font-bold text-ink">Fractions</p>
              </div>
              <ProgressRing value={68} size={56} strokeWidth={6} />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {["Learn", "Try It", "Quiz"].map((s) => (
                <div key={s} className="rounded-xl bg-card px-3 py-3 text-center shadow-sm">
                  <p className="text-xs font-semibold text-ink">{s}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-semibold text-muted">Today&apos;s Challenge</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                Solve 3 fraction problems in under 60 seconds
              </p>
              <div className="mt-3 flex items-center justify-between text-xs font-semibold">
                <span className="text-accent">+15 XP</span>
                <span className="text-muted">🔥 5 day streak</span>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Journey */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-center text-2xl font-extrabold text-ink sm:text-3xl">
          One learning journey, start to finish
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {journey.map((j, i) => (
            <React.Fragment key={j.label}>
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-card px-5 py-4 shadow-sm">
                <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <j.icon className="size-5" />
                </span>
                <span className="text-sm font-semibold text-ink">{j.label}</span>
              </div>
              {i < journey.length - 1 && (
                <ArrowRight className="hidden size-4 text-lilac-dark sm:block" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-card-gradient py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">How Solvea works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <Card key={s.title} className="bg-card">
                <span className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">Everything you need to actually learn</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} hover>
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-bold text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-ink-gradient py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-5 text-center">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            Ready to understand your next question?
          </h2>
          <p className="mt-3 max-w-lg text-sm text-white/70 sm:text-base">
            Join Solvea and turn homework into understanding — one topic at a time.
          </p>
          <Link href="/signup" className="mt-7">
            <Button size="lg" variant="secondary">
              Start Solving
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
