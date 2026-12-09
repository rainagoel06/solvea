"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, ChevronLeft } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Chip } from "@/components/ui/Chip";
import { Logo } from "@/components/layout/Logo";
import { useApp } from "@/context/AppContext";
import {
  BOARDS,
  Board,
  INDIAN_STATES,
  LEARNING_GOALS,
  LearningGoal,
  Subject,
} from "@/lib/types";
import { subjectsForGrade } from "@/lib/services/curriculum";
import { cn } from "@/lib/utils";

const ALL_SUBJECTS: Subject[] = [
  "Mathematics",
  "Science",
  "English",
  "Social Studies",
  "Computer Science",
  "Physics",
  "Chemistry",
  "Biology",
];

export default function OnboardingPage() {
  const { isAuthenticated, onboarding, saveOnboarding, completeOnboarding, ready } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [board, setBoard] = useState<Board | "">(onboarding.board ?? "");
  const [state, setState] = useState(onboarding.state ?? "");
  const [grade, setGrade] = useState<number | "">(onboarding.grade ?? "");
  const [subjects, setSubjects] = useState<Subject[]>(onboarding.subjects);
  const [goals, setGoals] = useState<LearningGoal[]>(onboarding.goals);

  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated) router.replace("/login");
    else if (onboarding.completed) router.replace("/dashboard");
  }, [ready, isAuthenticated, onboarding.completed, router]);

  const suggestedSubjects = grade ? subjectsForGrade(Number(grade)) : [];

  function toggleSubject(s: Subject) {
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function toggleGoal(g: LearningGoal) {
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  }

  function next() {
    if (step === 1) {
      saveOnboarding({ board: (board || null) as Board | null, state: state || null, grade: grade ? Number(grade) : null });
    }
    if (step === 2) saveOnboarding({ subjects });
    if (step === 3) {
      saveOnboarding({ goals });
      completeOnboarding();
      router.push("/dashboard");
      return;
    }
    setStep((s) => s + 1);
  }

  const canProceedStep1 = board && grade && (board !== "State Board" || state);
  const canProceedStep2 = subjects.length > 0;
  const canProceedStep3 = goals.length > 0;

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero-gradient px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="mb-6 flex items-center justify-center gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={cn(
                "h-1.5 w-16 rounded-full transition-colors",
                n <= step ? "bg-ink" : "bg-lilac-soft"
              )}
            />
          ))}
        </div>

        <Card className="bg-card shadow-lg shadow-lilac-dark/10">
          {step === 1 && (
            <div className="animate-fade-in">
              <h1 className="text-xl font-extrabold text-ink">What do you study?</h1>
              <p className="mt-1 text-sm text-muted">This shapes everything Solvea shows you.</p>
              <div className="mt-6 flex flex-col gap-4">
                <Select label="Board" value={board} onChange={(e) => setBoard(e.target.value as Board)}>
                  <option value="">Select your board</option>
                  {BOARDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </Select>
                {board === "State Board" && (
                  <Select label="State" value={state} onChange={(e) => setState(e.target.value)}>
                    <option value="">Select your state</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                )}
                <Select
                  label="Grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value ? Number(e.target.value) : "")}
                >
                  <option value="">Select your grade</option>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in">
              <h1 className="text-xl font-extrabold text-ink">What subjects do you want to learn?</h1>
              <p className="mt-1 text-sm text-muted">Pick as many as you like — you can change these later.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {(suggestedSubjects.length ? suggestedSubjects : ALL_SUBJECTS).map((s) => (
                  <Chip key={s} active={subjects.includes(s)} onClick={() => toggleSubject(s)}>
                    {subjects.includes(s) && <Check className="mr-1 inline size-3.5" />}
                    {s}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in">
              <h1 className="text-xl font-extrabold text-ink">What do you want help with?</h1>
              <p className="mt-1 text-sm text-muted">Solvea will highlight the right tools for you.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {LEARNING_GOALS.map((g) => (
                  <Chip key={g} active={goals.includes(g)} onClick={() => toggleGoal(g)}>
                    {goals.includes(g) && <Check className="mr-1 inline size-3.5" />}
                    {g}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className={step === 1 ? "invisible" : ""}
              icon={<ChevronLeft className="size-4" />}
            >
              Back
            </Button>
            <Button
              size="sm"
              onClick={next}
              disabled={
                (step === 1 && !canProceedStep1) ||
                (step === 2 && !canProceedStep2) ||
                (step === 3 && !canProceedStep3)
              }
              icon={step < 3 ? undefined : <Check className="size-4" />}
              className={step < 3 ? "flex-row-reverse" : ""}
            >
              {step < 3 ? (
                <>
                  Continue <ChevronRight className="size-4" />
                </>
              ) : (
                "Finish setup"
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
