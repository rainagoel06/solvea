"use client";

import React, { useState } from "react";
import { Check, X, RotateCcw, Dumbbell, BookOpenCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import { QuizQuestion } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function QuizPlayer({
  questions,
  loading = false,
  onFinish,
  onRetry,
  onRefresh,
  onPracticeWeak,
}: {
  questions: QuizQuestion[];
  loading?: boolean;
  onFinish?: (score: number, total: number) => void;
  onRetry?: () => void;
  onRefresh?: () => void;
  onPracticeWeak?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  function handleSelect(optionIndex: number) {
    if (selected !== null) return;
    setSelected(optionIndex);
    const correct = optionIndex === current.correctIndex;
    if (correct) setScore((s) => s + 1);
    setAnswers((a) => [...a, correct]);
  }

  function handleNext() {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      setDone(true);
      if (!finished) {
        setFinished(true);
        onFinish?.(score, questions.length);
      }
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center animate-fade-in">
        <div className="size-8 animate-spin rounded-full border-3 border-accent border-t-transparent" />
        <p className="text-sm font-semibold text-ink">Generating real-time AI quiz questions...</p>
        <p className="text-xs text-muted">Curating syllabus-aligned questions tailored to your grade & stream.</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8 text-center animate-fade-in">
        <p className="text-sm font-semibold text-ink">No questions loaded yet.</p>
        <p className="text-xs text-muted">Click below to generate a fresh real-time quiz batch.</p>
        {onRefresh ? (
          <Button size="sm" variant="primary" onClick={onRefresh}>
            ⚡ Generate Fresh Questions
          </Button>
        ) : onRetry ? (
          <Button size="sm" variant="primary" onClick={onRetry}>
            ⚡ Load Questions
          </Button>
        ) : null}
      </div>
    );
  }

  if (done) {
    const accuracy = Math.round((score / questions.length) * 100);

    // Recommendation logic based on score and topic accuracy
    let recommendationTitle = "";
    let recommendationBody = "";
    let badgeTone: "success" | "warning" | "danger" = "success";
    let badgeLabel = "";
    let Icon = CheckCircle2;

    if (accuracy >= 80) {
      badgeTone = "success";
      badgeLabel = "Strong performance";
      recommendationTitle = "Topic Mastered!";
      recommendationBody =
        "You have demonstrated strong performance on this topic! You are ready to move on to advanced practice or explore the next concept.";
      Icon = CheckCircle2;
    } else {
      badgeTone = "danger";
      badgeLabel = "This topic needs more revision";
      recommendationTitle = "Revision Recommended";
      recommendationBody =
        "This topic needs more revision. Review the step-by-step explanations and core concepts before re-attempting.";
      Icon = AlertCircle;
    }

    return (
      <div className="flex flex-col items-center gap-5 py-6 text-center animate-fade-in">
        {/* Prominent Fractional Score Display */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Badge tone={badgeTone}>{badgeLabel}</Badge>
            <span className="text-xs font-semibold text-muted">({accuracy}% Accuracy)</span>
          </div>
          <p className="mt-1 text-5xl font-black tracking-tight text-ink sm:text-6xl">
            Score: {score} / {questions.length}
          </p>
          <p className="text-sm font-semibold text-muted">Correct Answers</p>
        </div>

        {/* Clear Recommendation Card */}
        <Card
          className={cn(
            "w-full max-w-md text-left transition-all p-4 border",
            accuracy >= 80 && "border-success/30 bg-success-soft/40",
            accuracy >= 50 && accuracy < 80 && "border-warning/30 bg-warning-soft/40",
            accuracy < 50 && "border-danger/30 bg-danger-soft/40"
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "p-2 rounded-xl text-white mt-0.5",
                accuracy >= 80 && "bg-success",
                accuracy >= 50 && accuracy < 80 && "bg-warning",
                accuracy < 50 && "bg-danger"
              )}
            >
              <Icon className="size-5" />
            </div>
            <div>
              <p className="font-bold text-ink text-sm">{recommendationTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-ink/80">{recommendationBody}</p>
            </div>
          </div>
        </Card>

        {/* Per-question check indicators */}
        <div className="flex flex-wrap justify-center gap-2">
          {answers.map((a, i) => (
            <span
              key={i}
              className={cn(
                "flex size-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs",
                a ? "bg-success" : "bg-danger"
              )}
            >
              {a ? <Check className="size-3.5" /> : <X className="size-3.5" />}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <Button variant="outline" size="sm" icon={<RotateCcw className="size-4" />} onClick={onRetry}>
              Try Again
            </Button>
          )}
          {onPracticeWeak && accuracy < 80 && (
            <Button size="sm" icon={<Dumbbell className="size-4" />} onClick={onPracticeWeak}>
              Revise Topic Concepts
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-xs font-semibold text-muted">
        <span className="font-bold text-ink">
          {index + 1} / {questions.length}
        </span>
        <span>{Math.round(((index + (selected !== null ? 1 : 0)) / questions.length) * 100)}%</span>
      </div>
      <ProgressBar value={((index + (selected !== null ? 1 : 0)) / questions.length) * 100} />

      <p className="text-sm font-semibold text-ink">{current.prompt}</p>

      <div className="flex flex-col gap-2">
        {current.options.map((opt, i) => {
          const isCorrect = i === current.correctIndex;
          const isSelected = i === selected;
          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={selected !== null}
              className={cn(
                "flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors",
                selected === null && "border-border bg-card hover:bg-lilac-mist",
                selected !== null && isCorrect && "border-success bg-success-soft",
                selected !== null && isSelected && !isCorrect && "border-danger bg-danger-soft",
                selected !== null && !isCorrect && !isSelected && "border-border bg-card opacity-60"
              )}
            >
              {opt}
              {selected !== null && isCorrect && <Check className="size-4 text-success" />}
              {selected !== null && isSelected && !isCorrect && <X className="size-4 text-danger" />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="rounded-xl bg-lilac-mist/60 p-3 text-sm text-ink animate-fade-in">
          {current.explanation}
        </div>
      )}

      <div className="flex justify-end">
        <Button size="sm" onClick={handleNext} disabled={selected === null}>
          {index + 1 === questions.length ? "Finish" : "Next"}
        </Button>
      </div>
    </div>
  );
}
