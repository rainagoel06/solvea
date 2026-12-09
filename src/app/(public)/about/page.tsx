"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Check,
  ShieldCheck,
  BookOpenCheck,
  BrainCircuit,
  Compass,
  Lock,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const pillars = [
  {
    num: "01",
    icon: Compass,
    title: "Approach First, Answer Second",
    tagline: "Building problem-solving intuition",
    body: "We never dump a raw answer without explaining the game plan. Every solution opens with a high-level roadmap so students learn how to think, not just what to write.",
    highlights: ["High-Level Strategy", "Step Rationale", "Conceptual Clarity"],
  },
  {
    num: "02",
    icon: BookOpenCheck,
    title: "Matched to Your Board & Grade",
    tagline: "Precision curriculum alignment",
    body: "Whether studying CBSE Class 10 Physics or ICSE Class 8 Maths, Solvea adapts its formula conventions, terminology depth, and step detail to your exact grade.",
    highlights: ["CBSE & ICSE", "State Boards", "Grade-Appropriate Depth"],
  },
  {
    num: "03",
    icon: BrainCircuit,
    title: "Interactive Step Clarification",
    tagline: "Never remain stuck on a step",
    body: "Unsure how a calculation happened? Click 'Why is this step correct?', 'Simplify it', or 'Give an analogy' on any line to get instant targeted clarification.",
    highlights: ["Socratic Follow-ups", "Real-world Analogies", "Instant Simplification"],
  },
  {
    num: "04",
    icon: Lock,
    title: "Complete Account Data Isolation",
    tagline: "Your private learning sanctuary",
    body: "Your notes, study history, quiz scores, XP, and streaks are bound to your secure user ID. No shared state or data leaking across student accounts.",
    highlights: ["Session Hashing", "SQLite Persistence", "100% Isolated State"],
  },
];

const comparisonData = [
  {
    feature: "Explanation Structure",
    generic: "Unstructured single paragraph or dense text wall",
    solvea: "Approach → Step 1 → Step 2 → Final Answer",
  },
  {
    feature: "Syllabus Context",
    generic: "Generic international or out-of-syllabus answers",
    solvea: "Matched to CBSE, ICSE, NIOS & State Board standards",
  },
  {
    feature: "Step Interactivity",
    generic: "Static output — no way to query individual steps",
    solvea: "Click 'Why?', 'Simplify', or 'Analogy' on any step",
  },
  {
    feature: "Learning Progression",
    generic: "No memory of previous questions or progress",
    solvea: "Auto-tracks topic strength, quiz scores & daily streaks",
  },
  {
    feature: "Privacy & Data",
    generic: "Shared public sessions & generic profiles",
    solvea: "Isolated server session & dedicated user database",
  },
];

export default function AboutPage() {
  const [activeTab, setActiveTab] = useState<"story" | "pedagogy" | "comparison">("story");

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:py-16 flex flex-col gap-14">
      {/* 1. Distinct Modern Header Section */}
      <section className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-card border border-border p-8 sm:p-12 shadow-sm">
        {/* Ambient background glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-accent/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-lilac-dark/10 blur-3xl" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-bold text-accent">
            <Sparkles className="size-3.5" />
            <span>The Solvea Story</span>
          </div>

          {/* Unique Page Segment Control */}
          <div className="flex rounded-xl bg-bg p-1 border border-border/80 text-xs font-bold">
            <button
              onClick={() => setActiveTab("story")}
              className={`rounded-lg px-3.5 py-1.5 transition-all ${
                activeTab === "story"
                  ? "bg-card text-accent shadow-xs font-black"
                  : "text-muted hover:text-ink"
              }`}
            >
              Our Mission
            </button>
            <button
              onClick={() => setActiveTab("pedagogy")}
              className={`rounded-lg px-3.5 py-1.5 transition-all ${
                activeTab === "pedagogy"
                  ? "bg-card text-accent shadow-xs font-black"
                  : "text-muted hover:text-ink"
              }`}
            >
              4 Pillars
            </button>
            <button
              onClick={() => setActiveTab("comparison")}
              className={`rounded-lg px-3.5 py-1.5 transition-all ${
                activeTab === "comparison"
                  ? "bg-card text-accent shadow-xs font-black"
                  : "text-muted hover:text-ink"
              }`}
            >
              Why Solvea
            </button>
          </div>
        </div>

        <div className="max-w-3xl flex flex-col gap-4">
          <h1 className="text-3xl font-black tracking-tight text-ink sm:text-5xl leading-[1.12]">
            Transforming homework copy-pasting into{" "}
            <span className="bg-gradient-to-r from-accent via-lilac-dark to-accent bg-clip-text text-transparent">
              genuine understanding.
            </span>
          </h1>

          <p className="text-base sm:text-lg font-medium leading-relaxed text-muted">
            Solvea was built to bridge the gap between getting an answer and actually learning the concept. Designed for Class 1 to 12 students across Indian & international boards.
          </p>
        </div>
      </section>

      {/* 2. Interactive Dynamic Tab Content */}

      {/* TAB 1: STORY / CONTRAST VIEW */}
      {activeTab === "story" && (
        <section className="flex flex-col gap-10 animate-fade-in">
          <div className="grid gap-6 md:grid-cols-2">
            {/* The Old Way */}
            <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-bg p-6 sm:p-8">
              <span className="inline-block self-start text-xs font-extrabold uppercase tracking-wider text-muted/80 bg-border/40 px-2.5 py-1 rounded-md">
                The Traditional Problem
              </span>
              <h2 className="text-xl font-bold text-ink">Static Answer Copying</h2>
              <p className="text-sm font-medium leading-relaxed text-muted">
                When students copy static homework answers from search engines or generic forums, they pass today&apos;s checkmark but struggle in tomorrow&apos;s exam room.
              </p>
              <ul className="mt-2 flex flex-col gap-2 text-xs font-semibold text-muted">
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-red-400 shrink-0" />
                  No explanation of underlying formulas
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-red-400 shrink-0" />
                  Out-of-syllabus terminology and steps
                </li>
                <li className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-red-400 shrink-0" />
                  Zero interactive follow-up when confused
                </li>
              </ul>
            </div>

            {/* The Solvea Way */}
            <div className="relative overflow-hidden flex flex-col gap-4 rounded-2xl border border-accent/40 bg-accent-soft/30 p-6 sm:p-8">
              <div className="pointer-events-none absolute -bottom-10 -right-10 size-40 rounded-full bg-accent/15 blur-2xl" />
              <span className="inline-block self-start text-xs font-black uppercase tracking-wider text-accent bg-card px-2.5 py-1 rounded-md border border-accent/20">
                The Solvea Transform
              </span>
              <h2 className="text-xl font-bold text-ink">Structured Socratic Learning</h2>
              <p className="text-sm font-medium leading-relaxed text-ink/80">
                Solvea decomposes complex questions into logical steps. It acts as an instant 24/7 tutor that explains the reasoning behind each step in plain, grade-appropriate language.
              </p>
              <ul className="mt-2 flex flex-col gap-2 text-xs font-bold text-ink">
                <li className="flex items-center gap-2 text-accent">
                  <Check className="size-4 shrink-0 text-accent" />
                  Strategy & approach explained before steps
                </li>
                <li className="flex items-center gap-2 text-accent">
                  <Check className="size-4 shrink-0 text-accent" />
                  Matched to exact CBSE/ICSE curriculum grade
                </li>
                <li className="flex items-center gap-2 text-accent">
                  <Check className="size-4 shrink-0 text-accent" />
                  Ask &apos;Why?&apos;, &apos;Simplify&apos; or &apos;Analogy&apos; on any step
                </li>
              </ul>
            </div>
          </div>

          {/* Editorial Manifesto Banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl bg-card border border-border p-6 sm:p-8">
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-ink">100% Student Data Isolation</h3>
                <p className="text-xs text-muted font-medium mt-0.5 max-w-lg">
                  Every student gets a completely private database session. Your learning history, saved questions, XP, and personal notes remain confidential to your account.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("pedagogy")}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:underline shrink-0"
            >
              Explore 4 Pillars <ChevronRight className="size-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: PEDAGOGY / 4 PILLARS CONNECTED STEPPER */}
      {activeTab === "pedagogy" && (
        <section className="flex flex-col gap-8 animate-fade-in">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Core Philosophy</span>
            <h2 className="text-2xl font-black text-ink">Built on 4 Pedagogical Pillars</h2>
          </div>

          {/* Connected Timeline Thread Layout */}
          <div className="relative flex flex-col gap-8 pl-4 sm:pl-8 before:absolute before:left-3 sm:before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-accent before:via-lilac-dark before:to-border">
            {pillars.map((p) => (
              <div key={p.num} className="relative flex items-start gap-4 sm:gap-6 group">
                {/* Node Pill */}
                <div className="flex size-8 sm:size-10 shrink-0 items-center justify-center rounded-full bg-card border-2 border-accent text-accent font-black text-xs sm:text-sm shadow-xs transition-transform group-hover:scale-110">
                  {p.num}
                </div>

                {/* Content Card */}
                <div className="flex flex-1 flex-col gap-3 rounded-2xl bg-card border border-border p-6 shadow-2xs hover:border-accent/40 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-ink">{p.title}</h3>
                    <span className="text-xs font-bold text-accent bg-accent-soft px-2.5 py-0.5 rounded-full">
                      {p.tagline}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-medium leading-relaxed text-muted">
                    {p.body}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {p.highlights.map((h) => (
                      <span key={h} className="rounded-md bg-lilac-mist/40 px-2 py-1 text-[11px] font-bold text-ink">
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: COMPARISON SHOWCASE */}
      {activeTab === "comparison" && (
        <section className="flex flex-col gap-8 animate-fade-in">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Direct Comparison</span>
            <h2 className="text-2xl font-black text-ink">How Solvea Differs From Generic Tools</h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
            <div className="grid grid-cols-12 bg-lilac-mist/50 border-b border-border p-4 text-xs font-extrabold uppercase tracking-wider text-ink">
              <div className="col-span-4 sm:col-span-3">Feature</div>
              <div className="col-span-4 sm:col-span-4 text-muted">Generic Search / AI</div>
              <div className="col-span-4 sm:col-span-5 text-accent">Solvea Learning Companion</div>
            </div>

            <div className="divide-y divide-border/60">
              {comparisonData.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center p-4 text-xs sm:text-sm hover:bg-lilac-mist/20 transition-colors">
                  <div className="col-span-4 sm:col-span-3 font-bold text-ink pr-2">
                    {row.feature}
                  </div>
                  <div className="col-span-4 sm:col-span-4 text-muted font-medium pr-2">
                    {row.generic}
                  </div>
                  <div className="col-span-4 sm:col-span-5 font-bold text-ink flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-accent" />
                    <span>{row.solvea}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Sleek Metrics Horizontal Banner */}
      <section className="grid grid-cols-2 gap-4 rounded-2xl bg-card border border-border p-6 shadow-2xs sm:grid-cols-4">
        <div className="flex flex-col gap-1 border-r border-border/60 pr-4 last:border-r-0">
          <span className="text-2xl font-black text-ink">100%</span>
          <span className="text-xs font-medium text-muted">Board & Grade Aligned</span>
        </div>
        <div className="flex flex-col gap-1 border-r border-border/60 pr-4 last:border-r-0">
          <span className="text-2xl font-black text-accent">Grades 1–12</span>
          <span className="text-xs font-medium text-muted">All Subjects Covered</span>
        </div>
        <div className="flex flex-col gap-1 border-r border-border/60 pr-4 last:border-r-0">
          <span className="text-2xl font-black text-ink">4-Step</span>
          <span className="text-xs font-medium text-muted">Pedagogical Framework</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-2xl font-black text-accent">Private</span>
          <span className="text-xs font-medium text-muted">Data Session Security</span>
        </div>
      </section>

      {/* 4. Sleek Dark CTA Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-ink text-white p-8 sm:p-10 shadow-lg">
        <div className="pointer-events-none absolute -top-20 -right-20 size-60 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-2 text-center sm:text-left">
            <h3 className="text-2xl font-black text-white">Start understanding your studies today</h3>
            <p className="text-xs sm:text-sm text-white/70 font-medium max-w-md">
              Create your account to unlock personalized step-by-step guidance, practice quizzes, and real progress tracking.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link href="/features">
              <Button size="sm" variant="outline" className="font-bold border-white/20 text-white hover:bg-white/10">
                Features
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" icon={<ArrowRight className="size-3.5" />} className="font-bold flex-row-reverse bg-accent hover:bg-accent-hover text-white">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
