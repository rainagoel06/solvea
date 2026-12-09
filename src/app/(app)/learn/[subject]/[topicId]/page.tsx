"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, Lightbulb, PenLine, Puzzle as PuzzleIcon, LayoutGrid, Dumbbell, Check } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DifficultyBadge } from "@/components/ui/Badge";
import { useApp } from "@/context/AppContext";
import { topicsForSubject } from "@/lib/services/curriculum";
import { puzzlesForSubject } from "@/lib/services/puzzles";
import { buildQuiz, analyzeQuestion, buildSolution, generateSimilarQuestions } from "@/lib/services/mock-ai";
import { Subject } from "@/lib/types";
import { QuizPlayer } from "@/components/solvea/QuizPlayer";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const stages = [
  { key: "learn", label: "Learn", icon: BookOpen },
  { key: "example", label: "Example", icon: Lightbulb },
  { key: "try", label: "Try It", icon: PenLine },
  { key: "challenge", label: "Mini Challenge", icon: PuzzleIcon },
  { key: "quiz", label: "Quick Quiz", icon: LayoutGrid },
  { key: "practice", label: "Practice", icon: Dumbbell },
] as const;

type StageKey = (typeof stages)[number]["key"];

export default function TopicPage({
  params,
}: {
  params: Promise<{ subject: string; topicId: string }>;
}) {
  const { subject: rawSubject, topicId } = use(params);
  const subject = decodeURIComponent(rawSubject) as Subject;
  const { onboarding, user, markTopicStarted, addQuizResult, addXp } = useApp();
  const { showToast } = useToast();
  const router = useRouter();
  const grade = onboarding.grade ?? 8;
  const topic = topicsForSubject(subject, grade).find((t) => t.id === topicId);
  const [active, setActive] = useState<StageKey>("learn");
  const [tryAnswerShown, setTryAnswerShown] = useState(false);
  const [challengeSolved, setChallengeSolved] = useState(false);
  const [challengeChoice, setChallengeChoice] = useState<string | null>(null);

  useEffect(() => {
    if (topic) markTopicStarted(topic.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.id]);

  if (!topic) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-muted">Topic not found.</p>
        <Link href={`/learn/${encodeURIComponent(subject)}`}>
          <Button variant="outline">Back to {subject}</Button>
        </Link>
      </div>
    );
  }

  const analysis = analyzeQuestion(topic.name, subject);
  const solution = buildSolution(topic.name, analysis, user.explanationPreference);
  const practiceQuestions = generateSimilarQuestions(analysis);
  const puzzle = puzzlesForSubject(subject)[0] ?? puzzlesForSubject("All")[0];
  const quizQuestions = buildQuiz(subject, topic.name, topic.difficulty, 5);

  function handleChallengeSubmit(choice: string) {
    setChallengeChoice(choice);
    if (choice === puzzle.answer) {
      setChallengeSolved(true);
      addXp(puzzle.xp);
      showToast(`Correct! +${puzzle.xp} XP`);
    } else {
      showToast("Not quite — try again.", "error");
    }
  }

  const topicName = topic.name;
  const topicDifficulty = topic.difficulty;

  function handleQuizFinish(score: number, total: number) {
    addQuizResult({
      id: `topic-quiz-${Date.now()}`,
      subject,
      topic: topicName,
      difficulty: topicDifficulty,
      quizType: "Topic Quiz",
      score,
      total,
      date: new Date().toISOString(),
      weakTopics: score < total ? [topicName] : [],
    });
    showToast(`Quiz complete — ${score}/${total}`);
  }

  const currentIndex = stages.findIndex((s) => s.key === active);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/learn/${encodeURIComponent(subject)}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
        >
          <ArrowLeft className="size-4" /> {subject}
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{topic.name}</h1>
          <DifficultyBadge difficulty={topic.difficulty} />
        </div>
      </div>

      {/* Stage tabs */}
      <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
        {stages.map((s, i) => (
          <button
            key={s.key}
            onClick={() => setActive(s.key)}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              active === s.key
                ? "border-ink bg-ink text-white"
                : "border-border bg-card text-ink hover:bg-lilac-mist"
            )}
          >
            <s.icon className="size-4" />
            {s.label}
            {i < currentIndex && <Check className="size-3.5 text-success" />}
          </button>
        ))}
      </div>

      <Card className="min-h-[280px]">
        {active === "learn" && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-ink">What is {topic.name.toLowerCase()}?</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">{solution.approach}</p>
            <ul className="mt-4 flex flex-col gap-2">
              {analysis.concepts.map((c) => (
                <li key={c} className="flex items-center gap-2 text-sm text-muted">
                  <span className="size-1.5 rounded-full bg-accent" /> {c}
                </li>
              ))}
            </ul>
          </div>
        )}

        {active === "example" && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-ink">Worked example</h2>
            <div className="mt-4 flex flex-col gap-3">
              {solution.steps.map((s, i) => (
                <div key={s.id} className="rounded-xl border border-border bg-lilac-mist/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-accent">Step {i + 1}: {s.title}</p>
                  <p className="mt-1 text-sm text-ink">{s.content}</p>
                </div>
              ))}
              <div className="rounded-xl bg-ink px-4 py-3 text-sm font-bold text-white">
                Final answer: {solution.finalAnswer}
              </div>
            </div>
          </div>
        )}

        {active === "try" && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-ink">Try it yourself</h2>
            <p className="mt-3 text-sm text-ink">{practiceQuestions[1]?.question}</p>
            <Button size="sm" variant="secondary" className="mt-4" onClick={() => setTryAnswerShown((v) => !v)}>
              {tryAnswerShown ? "Hide approach" : "Show approach"}
            </Button>
            {tryAnswerShown && (
              <p className="mt-3 rounded-xl bg-accent-soft p-3 text-sm text-ink">
                Use the same approach: {solution.approach}
              </p>
            )}
          </div>
        )}

        {active === "challenge" && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-ink">Mini challenge</h2>
            <p className="mt-3 text-sm text-ink">{puzzle.prompt}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {puzzle.choices?.map((c) => (
                <button
                  key={c}
                  onClick={() => handleChallengeSubmit(c)}
                  disabled={challengeSolved}
                  className={cn(
                    "rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors",
                    challengeChoice === c && c === puzzle.answer && "border-success bg-success-soft",
                    challengeChoice === c && c !== puzzle.answer && "border-danger bg-danger-soft",
                    challengeChoice !== c && "border-border bg-card hover:bg-lilac-mist"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            {challengeSolved && (
              <p className="mt-3 text-sm font-semibold text-success">Solved! +{puzzle.xp} XP</p>
            )}
          </div>
        )}

        {active === "quiz" && (
          <div className="animate-fade-in">
            <h2 className="mb-4 font-bold text-ink">Quick quiz</h2>
            <QuizPlayer questions={quizQuestions} onFinish={handleQuizFinish} />
          </div>
        )}

        {active === "practice" && (
          <div className="animate-fade-in">
            <h2 className="font-bold text-ink">Practice more</h2>
            <div className="mt-4 flex flex-col gap-3">
              {practiceQuestions.map((q) => (
                <div key={q.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                  <div>
                    <p className="text-sm text-ink">{q.question}</p>
                    <DifficultyBadge difficulty={q.difficulty} />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      router.push(`/ask?prefill=${encodeURIComponent(q.question)}`);
                    }}
                  >
                    Solve
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="flex justify-end">
        {currentIndex < stages.length - 1 && (
          <Button onClick={() => setActive(stages[currentIndex + 1].key)}>
            Next: {stages[currentIndex + 1].label}
          </Button>
        )}
      </div>
    </div>
  );
}
