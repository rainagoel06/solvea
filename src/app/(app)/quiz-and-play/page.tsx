"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Gamepad2, LayoutGrid, RefreshCw, RotateCcw, Sparkles, Timer, Zap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { QuizPlayer } from "@/components/solvea/QuizPlayer";
import { useApp } from "@/context/AppContext";
import { subjectsForGrade, topicsForSubject } from "@/lib/services/curriculum";
import { buildQuizAsync } from "@/lib/services/mock-ai";
import { allPuzzleSubjects, dailyChallengeFor, generateFreshPuzzle, get24HourDailyPuzzleGrid, getDailyResetCountdown } from "@/lib/services/puzzles";
import { Difficulty, QuizQuestion, QuizType, Subject, Puzzle } from "@/lib/types";
import { SubjectIcon } from "@/components/ui/SubjectIcon";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export default function QuizAndPlayPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab: "quiz" | "play" = searchParams.get("tab") === "play" ? "play" : "quiz";
  const setActiveTab = (tab: "quiz" | "play") => {
    router.replace(`/quiz-and-play?tab=${tab}`, { scroll: false });
  };

  const {
    user,
    onboarding,
    addQuizResult,
    solvePuzzle,
    recordPuzzleAttempt,
    attemptedPuzzleIds = [],
    history = [],
    completeDailyChallenge,
    dailyChallengeCompletedDate,
  } = useApp();
  const { showToast } = useToast();

  // Quiz state
  const grade = onboarding.grade ?? 12;
  const board = onboarding.board ?? "CBSE";
  const activeStream = user.stream || onboarding.stream || "Science with Computer Science";
  const subjects = useMemo(() => subjectsForGrade(grade, activeStream, board), [grade, activeStream, board]);

  const quizType: QuizType = "Quick Quiz";
  const [count, setCount] = useState(5);
  const [selectedSubject, setSelectedSubject] = useState<Subject>(subjects[0] ?? "Mathematics");
  const [topic, setTopic] = useState<string>("");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [phase, setPhase] = useState<"config" | "playing">("config");
  const [sessionKey, setSessionKey] = useState(0);

  const subject: Subject = subjects.length > 0 && !subjects.includes(selectedSubject) ? subjects[0] : selectedSubject;
  const setSubject = (s: Subject) => setSelectedSubject(s);

  const topics = useMemo(() => topicsForSubject(subject, grade), [subject, grade]);
  const effectiveTopic = topic && topics.some((t) => t.name === topic) ? topic : topics[0]?.name || subject;

  const excludedQuestionsRef = useRef<string[]>([]);
  const requestKey = `${subject}|${effectiveTopic}|${difficulty}|${count}|${quizType}|${sessionKey}|${board}|${onboarding.state ?? ""}|${grade}|${activeStream}`;
  const [quizResultState, setQuizResultState] = useState<{ key: string; questions: QuizQuestion[] }>({
    key: "",
    questions: [],
  });
  const loadingQuiz = quizResultState.key !== requestKey;
  const questions = quizResultState.key === requestKey ? quizResultState.questions : [];

  const refreshQuizQuestions = React.useCallback(() => {
    setSessionKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    buildQuizAsync(subject, effectiveTopic, difficulty, count, {
      board: onboarding.board ?? "CBSE",
      state: onboarding.state,
      grade: onboarding.grade ?? 12,
      stream: activeStream,
      quizType,
      excludedQuestions: excludedQuestionsRef.current,
    }).then((res) => {
      if (active) {
        setQuizResultState({ key: requestKey, questions: res });
        const newPrompts = res.map((q) => q.prompt);
        excludedQuestionsRef.current = Array.from(new Set([...excludedQuestionsRef.current, ...newPrompts]));
      }
    });
    return () => {
      active = false;
    };
  }, [requestKey, subject, effectiveTopic, difficulty, count, quizType, onboarding.board, onboarding.state, onboarding.grade, activeStream]);

  function handleFinishQuiz(score: number, total: number) {
    addQuizResult({
      id: `quiz-${Date.now()}`,
      subject,
      topic: effectiveTopic,
      difficulty,
      quizType,
      score,
      total,
      date: new Date().toISOString(),
      weakTopics: score < total ? [effectiveTopic] : [],
    });
    showToast(`Quiz complete — ${score}/${total}`);
  }

  // Play & Puzzles state
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [puzzleSlotOverrides, setPuzzleSlotOverrides] = useState<Record<number, Puzzle>>({});
  const [puzzleGridSeed, setPuzzleGridSeed] = useState(0);
  const [activePuzzle, setActivePuzzle] = useState<Puzzle | null>(null);
  const [solvedIds, setSolvedIds] = useState<Set<string>>(new Set());
  const [choice, setChoice] = useState<string | null>(null);
  const [hintShown, setHintShown] = useState(false);
  const [resetTime, setResetTime] = useState(getDailyResetCountdown());

  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeChoice, setChallengeChoice] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [challengeCelebrate, setChallengeCelebrate] = useState(false);

  const savedPuzzleIds = useMemo(
    () => history.filter((q) => q.saved).map((q) => q.id),
    [history]
  );

  const challenge = dailyChallengeFor(new Date(), attemptedPuzzleIds, savedPuzzleIds);
  const challengeDoneToday = dailyChallengeCompletedDate === new Date().toDateString();
  const puzzleSubjects: (Subject | "All")[] = ["All", ...allPuzzleSubjects()];

  const basePuzzleList = useMemo(() => {
    void puzzleGridSeed;
    return get24HourDailyPuzzleGrid(subjectFilter, new Date(), attemptedPuzzleIds, savedPuzzleIds);
  }, [subjectFilter, attemptedPuzzleIds, savedPuzzleIds, puzzleGridSeed]);

  const puzzleList = useMemo(
    () => basePuzzleList.map((p, idx) => puzzleSlotOverrides[idx] ?? p),
    [basePuzzleList, puzzleSlotOverrides]
  );

  // Live 24-Hour Reset Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = getDailyResetCountdown();
      setResetTime(remaining);
      if (remaining.hours === 0 && remaining.minutes === 0 && remaining.seconds === 0) {
        setPuzzleSlotOverrides({});
        setPuzzleGridSeed((s) => s + 1);
        showToast("24-Hour Reset! Fresh daily puzzles are now live.");
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [showToast]);

  function openPuzzle(p: Puzzle) {
    setActivePuzzle(p);
    setChoice(null);
    setHintShown(false);
  }

  function loadNextPuzzleVariation() {
    if (!activePuzzle) return;
    const fresh = generateFreshPuzzle(activePuzzle.type, activePuzzle.subject);
    const idx = puzzleList.findIndex((p) => p.id === activePuzzle.id);
    if (idx !== -1) {
      setPuzzleSlotOverrides((prev) => ({ ...prev, [idx]: fresh }));
    }
    setActivePuzzle(fresh);
    setChoice(null);
    setHintShown(false);
  }

  function refreshSinglePuzzleCard(targetPuzzle: Puzzle) {
    const fresh = generateFreshPuzzle(targetPuzzle.type, targetPuzzle.subject);
    const idx = puzzleList.findIndex((p) => p.id === targetPuzzle.id);
    if (idx !== -1) {
      setPuzzleSlotOverrides((prev) => ({ ...prev, [idx]: fresh }));
    }
    showToast("Loaded new puzzle variation!");
  }

  function refreshAllPuzzles() {
    setPuzzleSlotOverrides({});
    setPuzzleGridSeed((s) => s + 1);
    showToast("Refreshed all puzzle questions!");
  }

  function submitPuzzle(c: string) {
    if (!activePuzzle) return;
    setChoice(c);
    recordPuzzleAttempt(activePuzzle.id);

    if (c === activePuzzle.answer) {
      if (!solvedIds.has(activePuzzle.id)) {
        solvePuzzle(activePuzzle.xp, activePuzzle.id);
        setSolvedIds((s) => new Set(s).add(activePuzzle.id));
      }
      showToast(`Correct! +${activePuzzle.xp} XP`);
    } else {
      showToast("Not quite — try the hint or load a new question.", "error");
    }
  }

  function openChallenge() {
    setChallengeOpen(true);
    setChallengeChoice(null);
    setTimeLeft(60);
    setChallengeCelebrate(false);
  }

  function submitChallenge(c: string) {
    setChallengeChoice(c);
    if (c === challenge.answer) {
      completeDailyChallenge(challenge.xp);
      setChallengeCelebrate(true);
      showToast(`Challenge complete! +${challenge.xp} XP`);
    } else {
      showToast("Not quite right — come back tomorrow for a new one.", "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Quiz & Play</h1>
        <p className="mt-1 text-muted">Test your knowledge with official Class {grade} quizzes, puzzles, and daily challenges.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("quiz")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
            activeTab === "quiz"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <LayoutGrid className="size-4" />
          Syllabus Quizzes
        </button>
        <button
          onClick={() => setActiveTab("play")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
            activeTab === "play"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <Gamepad2 className="size-4" />
          Games & Puzzles
        </button>
      </div>

      {/* Quiz Tab */}
      {activeTab === "quiz" && (
        <div className="mx-auto w-full max-w-2xl flex flex-col gap-6">
          {phase === "config" && (
            <Card className="p-6 border border-border bg-card rounded-2xl shadow-xs flex flex-col gap-6">
              {/* 1. Quiz Header */}
              <div>
                <h2 className="text-xl font-bold text-ink sm:text-2xl">Create a Quiz</h2>
                <p className="mt-1 text-xs sm:text-sm text-muted">Choose what you want to practise.</p>
              </div>

              {/* 2. Subject Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                  Subject
                </label>
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => {
                    const isSelected = subject === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setSubject(s);
                          setTopic("");
                        }}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                          isSelected
                            ? "bg-accent-soft border-accent text-accent font-bold shadow-xs"
                            : "bg-card border-border text-ink hover:bg-lilac-mist/40"
                        )}
                      >
                        <SubjectIcon subject={s} className="size-3.5" />
                        <span>{s}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Number of Questions */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                  Number of questions
                </label>
                <div className="flex gap-2">
                  {[5, 10, 20].map((c) => {
                    const isSelected = count === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCount(c)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-w-[56px] text-center",
                          isSelected
                            ? "bg-accent-soft border-accent text-accent font-bold shadow-xs"
                            : "bg-card border-border text-ink hover:bg-lilac-mist/40"
                        )}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Difficulty */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                  Difficulty
                </label>
                <div className="flex gap-2">
                  {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => {
                    const isSelected = difficulty === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={cn(
                          "px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-w-[72px] text-center",
                          isSelected
                            ? "bg-accent-soft border-accent text-accent font-bold shadow-xs"
                            : "bg-card border-border text-ink hover:bg-lilac-mist/40"
                        )}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Quiz Summary & 6. Start Button */}
              <div className="flex flex-col gap-3 pt-2">
                <p className="text-xs text-muted font-medium">
                  {subject} · {count} questions · {difficulty}
                </p>

                <Button
                  size="lg"
                  variant="primary"
                  className="h-11 px-6 font-bold text-xs rounded-xl shadow-xs self-start"
                  onClick={() => {
                    excludedQuestionsRef.current = [];
                    refreshQuizQuestions();
                    setPhase("playing");
                  }}
                >
                  Start Quiz →
                </Button>
              </div>
            </Card>
          )}

          {phase === "playing" && (
            <Card>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted">
                <span className="flex items-center gap-1.5">
                  <LayoutGrid className="size-4 text-accent" />
                  {quizType} · {subject} · {effectiveTopic}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={refreshQuizQuestions}
                    disabled={loadingQuiz}
                    className="flex items-center gap-1 rounded-full bg-lilac-mist/60 px-2.5 py-1 font-bold text-ink hover:bg-lilac-mist transition-colors cursor-pointer disabled:opacity-50"
                    title="Generate fresh real-time AI questions"
                  >
                    <RefreshCw className={cn("size-3", loadingQuiz && "animate-spin")} />
                    Shuffle / New Questions
                  </button>
                  <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-bold text-accent">
                    ⚡ Groq AI Quiz
                  </span>
                </div>
              </div>
              <QuizPlayer
                key={sessionKey}
                questions={questions}
                loading={loadingQuiz}
                onFinish={handleFinishQuiz}
                onRetry={refreshQuizQuestions}
                onRefresh={refreshQuizQuestions}
                onPracticeWeak={() => router.push("/progress")}
              />
              <Button variant="ghost" size="sm" className="mt-4" onClick={() => setPhase("config")}>
                Back to Quiz Centre
              </Button>
            </Card>
          )}
        </div>
      )}

      {/* Play & Games Tab */}
      {activeTab === "play" && (
        <div className="flex flex-col gap-6">
          {/* Daily challenge */}
          <Card className="bg-ink-gradient text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-white/70">
                    <Zap className="size-3.5" /> Today&apos;s Challenge
                  </p>
                  <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white">
                    <Clock className="size-3 animate-pulse" /> 24h Reset in {resetTime.formatted}
                  </span>
                </div>
                <p className="mt-2 max-w-md text-sm font-semibold">{challenge.prompt}</p>
                <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-white/80">
                  <span>+{challenge.xp} XP</span>
                  <Badge tone="neutral" className="bg-white/15 text-white">
                    {challenge.subject}
                  </Badge>
                </div>
              </div>
              {challengeDoneToday ? (
                <span className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold">
                  <CheckCircle2 className="size-4 text-success" /> Completed today
                </span>
              ) : (
                <Button variant="secondary" onClick={openChallenge}>
                  Take the Challenge
                </Button>
              )}
            </div>
          </Card>

          {/* Puzzle zone */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <h2 className="flex items-center gap-2 font-bold text-ink">
                  <Gamepad2 className="size-4" /> Puzzle Zone
                </h2>
                <span className="flex items-center gap-1 text-xs font-semibold text-muted bg-card border border-border rounded-full px-2.5 py-1">
                  <Clock className="size-3 text-accent" /> Resets in {resetTime.formatted}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                icon={<RefreshCw className="size-3.5" />}
                onClick={refreshAllPuzzles}
              >
                Refresh All
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {puzzleSubjects.map((s) => (
                <Chip key={s} active={subjectFilter === s} onClick={() => setSubjectFilter(s)}>
                  {s}
                </Chip>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {puzzleList.map((p) => (
                <Card key={p.id} hover onClick={() => openPuzzle(p)} className="flex flex-col gap-2 relative group">
                  <div className="flex items-center justify-between">
                    <Badge tone="lilac">{p.type}</Badge>
                    <div className="flex items-center gap-1.5">
                      {solvedIds.has(p.id) && <CheckCircle2 className="size-4 text-success" />}
                      <button
                        title="Load new question"
                        onClick={(e) => {
                          e.stopPropagation();
                          refreshSinglePuzzleCard(p);
                        }}
                        className="rounded-full p-1 text-muted hover:bg-lilac-mist hover:text-ink transition-colors"
                      >
                        <RefreshCw className="size-3" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-ink line-clamp-2">{p.prompt}</p>
                  <div className="mt-auto flex items-center justify-between text-xs font-semibold text-muted">
                    <span>{p.subject}</span>
                    <span className="text-accent">+{p.xp} XP</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Puzzle modal */}
          <Modal open={!!activePuzzle} onClose={() => setActivePuzzle(null)} title={activePuzzle?.type}>
            {activePuzzle && (
              <div className="flex flex-col gap-4">
                <p className="text-sm font-semibold text-ink">{activePuzzle.prompt}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {activePuzzle.choices?.map((c) => (
                    <button
                      key={c}
                      onClick={() => submitPuzzle(c)}
                      className={cn(
                        "rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors",
                        choice === c && c === activePuzzle.answer && "border-success bg-success-soft",
                        choice === c && c !== activePuzzle.answer && "border-danger bg-danger-soft",
                        choice !== c && "border-border bg-card hover:bg-lilac-mist"
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button variant="ghost" size="sm" onClick={() => setHintShown((v) => !v)}>
                    <Sparkles className="mr-1 size-3.5" /> {hintShown ? "Hide hint" : "Show hint"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<RotateCcw className="size-3.5" />}
                    onClick={loadNextPuzzleVariation}
                  >
                    Next Question
                  </Button>
                </div>
                {hintShown && <p className="rounded-xl bg-accent-soft p-3 text-sm text-ink">{activePuzzle.hint}</p>}
                {choice === activePuzzle.answer && (
                  <div className="flex flex-col gap-2 rounded-xl bg-success-soft p-3">
                    <p className="text-sm font-bold text-success">Correct! +{activePuzzle.xp} XP</p>
                    <Button
                      size="sm"
                      className="self-start mt-1"
                      icon={<RotateCcw className="size-4" />}
                      onClick={loadNextPuzzleVariation}
                    >
                      Next Question
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Modal>

          {/* Daily challenge modal */}
          <Modal open={challengeOpen} onClose={() => setChallengeOpen(false)} title="Today's Challenge">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <Badge
                  tone={
                    challenge.difficulty === "Easy"
                      ? "success"
                      : challenge.difficulty === "Medium"
                      ? "warning"
                      : "danger"
                  }
                >
                  {challenge.difficulty}
                </Badge>
                <span className="flex items-center gap-1 text-sm font-bold text-ink">
                  <Timer className="size-4" /> {timeLeft}s
                </span>
              </div>
              <p className="text-sm font-semibold text-ink">{challenge.prompt}</p>
              {!challengeChoice ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {challenge.choices?.map((c) => (
                    <button
                      key={c}
                      onClick={() => submitChallenge(c)}
                      disabled={timeLeft === 0}
                      className="rounded-xl border border-border bg-card px-4 py-2.5 text-left text-sm font-medium hover:bg-lilac-mist disabled:opacity-50"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              ) : challengeCelebrate ? (
                <div className="flex flex-col items-center gap-2 py-4 text-center animate-pop">
                  <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
                    <CheckCircle2 className="size-7" />
                  </span>
                  <p className="font-bold text-ink">Nicely done! +{challenge.xp} XP</p>
                </div>
              ) : (
                <p className="text-sm font-semibold text-danger">Not quite — the answer was {challenge.answer}.</p>
              )}
              {timeLeft === 0 && !challengeChoice && (
                <p className="text-sm font-semibold text-danger">Time&apos;s up! The answer was {challenge.answer}.</p>
              )}
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}
