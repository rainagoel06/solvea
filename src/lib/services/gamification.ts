import { Achievement, StudentLevel } from "@/lib/types";

const LEVEL_THRESHOLDS: { level: StudentLevel; minXp: number }[] = [
  { level: "Explorer", minXp: 0 },
  { level: "Learner", minXp: 150 },
  { level: "Problem Solver", minXp: 400 },
  { level: "Thinker", minXp: 800 },
  { level: "Master", minXp: 1500 },
];

export function levelForXp(xp: number): StudentLevel {
  let current: StudentLevel = "Explorer";
  for (const t of LEVEL_THRESHOLDS) {
    if (xp >= t.minXp) current = t.level;
  }
  return current;
}

export function nextLevelInfo(xp: number): { next: StudentLevel | null; remaining: number } {
  const idx = LEVEL_THRESHOLDS.findIndex((t) => xp < t.minXp);
  if (idx === -1) return { next: null, remaining: 0 };
  return {
    next: LEVEL_THRESHOLDS[idx].level,
    remaining: LEVEL_THRESHOLDS[idx].minXp - xp,
  };
}

export const STREAK_MILESTONES = [3, 7, 14, 30];

export function computeAchievements(stats: {
  questionsSolved: number;
  quizzesTaken: number;
  topicsStarted: number;
  puzzlesSolved: number;
  streak: number;
}): Achievement[] {
  return [
    {
      id: "first-step",
      name: "First Step",
      description: "Solved your first question with Solvea",
      unlocked: stats.questionsSolved >= 1,
    },
    {
      id: "curious-mind",
      name: "Curious Mind",
      description: "Solved 10 questions",
      unlocked: stats.questionsSolved >= 10,
    },
    {
      id: "quiz-starter",
      name: "Quiz Starter",
      description: "Completed your first quiz",
      unlocked: stats.quizzesTaken >= 1,
    },
    {
      id: "quiz-champion",
      name: "Quiz Champion",
      description: "Completed 5 quizzes",
      unlocked: stats.quizzesTaken >= 5,
    },
    {
      id: "topic-explorer",
      name: "Topic Explorer",
      description: "Started learning 5 different topics",
      unlocked: stats.topicsStarted >= 5,
    },
    {
      id: "puzzle-master",
      name: "Puzzle Master",
      description: "Solved 10 puzzles in Play & Learn",
      unlocked: stats.puzzlesSolved >= 10,
    },
    {
      id: "streak-7",
      name: "7 Day Streak",
      description: "Learned for 7 days in a row",
      unlocked: stats.streak >= 7,
    },
  ];
}
