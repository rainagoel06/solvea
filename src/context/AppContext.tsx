"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Achievement,
  OnboardingProfile,
  PersonalNote,
  QuizResult,
  SolvedQuestion,
  Subject,
  TopicStrength,
  UserProfile,
} from "@/lib/types";
import { computeAchievements, levelForXp } from "@/lib/services/gamification";
import { FullUserData } from "@/lib/db";

interface AppState {
  isAuthenticated: boolean;
  user: UserProfile;
  onboarding: OnboardingProfile;
  history: SolvedQuestion[];
  quizResults: QuizResult[];
  notes: PersonalNote[];
  xp: number;
  puzzlesSolved: number;
  lastActiveDate: string | null;
  streak: number;
  completedTopicIds: string[];
  dailyChallengeCompletedDate: string | null;
  attemptedPuzzleIds: string[];
  accountCreatedAt: string;
  lastAnnualPromptDate: string | null;
  annualPromptDismissed: boolean;
}

interface AuthResponse {
  success: boolean;
  error?: string;
}

interface AppContextValue extends AppState {
  login: (email: string, password?: string) => Promise<AuthResponse>;
  signup: (payload: { name: string; email: string; password: string }) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  saveOnboarding: (patch: Partial<OnboardingProfile>) => void;
  completeOnboarding: () => void;
  addSolvedQuestion: (q: SolvedQuestion) => void;
  updateSolvedQuestion: (id: string, patch: Partial<SolvedQuestion>) => void;
  toggleSaved: (id: string) => void;
  removeFromHistory: (id: string) => void;
  addQuizResult: (r: QuizResult) => void;
  addNote: (note: Omit<PersonalNote, "id" | "createdAt" | "updatedAt">) => void;
  updateNote: (id: string, patch: Partial<PersonalNote>) => void;
  deleteNote: (id: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addXp: (amount: number) => void;
  markTopicStarted: (topicId: string) => void;
  solvePuzzle: (xpReward: number, puzzleId?: string) => void;
  recordPuzzleAttempt: (puzzleId: string) => void;
  completeDailyChallenge: (xpReward: number) => void;
  confirmAnnualDataDeletion: (deleteData: boolean) => void;
  triggerAnnualPromptManually: () => void;
  dismissAnnualPrompt: () => void;
  isAnnualDeletionDue: boolean;
  annualModalOpen: boolean;
  setAnnualModalOpen: (open: boolean) => void;
  topicStrengths: TopicStrength[];
  achievements: Achievement[];
  level: ReturnType<typeof levelForXp>;
  ready: boolean;
}

const emptyUser: UserProfile = {
  name: "",
  email: "",
  academicLevel: "Grade 8",
  preferredSubjects: ["Mathematics", "Science"],
  explanationPreference: "Standard",
  theme: "Lilac",
  notifications: true,
};

const emptyOnboarding: OnboardingProfile = {
  board: null,
  state: null,
  grade: null,
  subjects: [],
  goals: [],
  completed: false,
};

const defaultUnauthenticatedState: AppState = {
  isAuthenticated: false,
  user: emptyUser,
  onboarding: emptyOnboarding,
  history: [],
  quizResults: [],
  notes: [],
  xp: 0,
  puzzlesSolved: 0,
  lastActiveDate: null,
  streak: 0,
  completedTopicIds: [],
  dailyChallengeCompletedDate: null,
  attemptedPuzzleIds: [],
  accountCreatedAt: new Date().toISOString(),
  lastAnnualPromptDate: null,
  annualPromptDismissed: false,
};

const AppContext = createContext<AppContextValue | null>(null);

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function recordStreakActivity(s: AppState): { lastActiveDate: string; streak: number } {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (s.lastActiveDate === today) {
    return {
      lastActiveDate: today,
      streak: s.streak === 0 ? 1 : s.streak,
    };
  }

  if (s.lastActiveDate === yesterday) {
    return {
      lastActiveDate: today,
      streak: (s.streak > 0 ? s.streak : 0) + 1,
    };
  }

  return {
    lastActiveDate: today,
    streak: 1,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultUnauthenticatedState);
  const [ready, setReady] = useState(false);
  const [annualModalOpen, setAnnualModalOpen] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Hydrate session on app mount from backend /api/auth/me
  useEffect(() => {
    async function checkAuthSession() {
      try {
        const res = await fetch("/api/auth/me");
        const json = await res.json();
        if (json.authenticated && json.data) {
          const data = json.data as FullUserData;
          setState({
            isAuthenticated: true,
            user: data.user || { ...emptyUser, name: json.user.name, email: json.user.email },
            onboarding: data.onboarding || emptyOnboarding,
            history: data.history || [],
            quizResults: data.quizResults || [],
            notes: data.notes || [],
            xp: data.xp || 0,
            puzzlesSolved: data.puzzlesSolved || 0,
            lastActiveDate: data.lastActiveDate || null,
            streak: data.streak || 0,
            completedTopicIds: data.completedTopicIds || [],
            dailyChallengeCompletedDate: data.dailyChallengeCompletedDate || null,
            attemptedPuzzleIds: data.attemptedPuzzleIds || [],
            accountCreatedAt: data.accountCreatedAt || new Date().toISOString(),
            lastAnnualPromptDate: data.lastAnnualPromptDate || null,
            annualPromptDismissed: !!data.annualPromptDismissed,
          });
        } else {
          setState(defaultUnauthenticatedState);
        }
      } catch {
        setState(defaultUnauthenticatedState);
      } finally {
        setReady(true);
      }
    }
    checkAuthSession();
  }, []);

  // Sync updated user state to server whenever state changes for an authenticated session
  useEffect(() => {
    if (!ready || !state.isAuthenticated) return;

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(() => {
      fetch("/api/user/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(state),
      }).catch((err) => console.error("Failed to sync user state:", err));
    }, 600);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [state, ready]);



  const login = useCallback(async (email: string, password?: string): Promise<AuthResponse> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, error: json.error || "Invalid email or password" };
      }

      const data = json.data as FullUserData;
      const newState: AppState = {
        isAuthenticated: true,
        user: data.user || { ...emptyUser, name: json.user.name, email: json.user.email },
        onboarding: data.onboarding || emptyOnboarding,
        history: data.history || [],
        quizResults: data.quizResults || [],
        notes: data.notes || [],
        xp: data.xp || 0,
        puzzlesSolved: data.puzzlesSolved || 0,
        lastActiveDate: data.lastActiveDate || null,
        streak: data.streak || 0,
        completedTopicIds: data.completedTopicIds || [],
        dailyChallengeCompletedDate: data.dailyChallengeCompletedDate || null,
        attemptedPuzzleIds: data.attemptedPuzzleIds || [],
        accountCreatedAt: data.accountCreatedAt || new Date().toISOString(),
        lastAnnualPromptDate: data.lastAnnualPromptDate || null,
        annualPromptDismissed: !!data.annualPromptDismissed,
      };

      const streakData = recordStreakActivity(newState);
      setState({ ...newState, ...streakData });
      return { success: true };
    } catch {
      return { success: false, error: "Network error during login. Please try again." };
    }
  }, []);

  const signup = useCallback(async (payload: { name: string; email: string; password: string }): Promise<AuthResponse> => {
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        return { success: false, error: json.error || "Failed to create account" };
      }

      const data = json.data as FullUserData;
      const newState: AppState = {
        isAuthenticated: true,
        user: data.user || { ...emptyUser, name: json.user.name, email: json.user.email },
        onboarding: data.onboarding || emptyOnboarding,
        history: data.history || [],
        quizResults: data.quizResults || [],
        notes: data.notes || [],
        xp: data.xp || 0,
        puzzlesSolved: data.puzzlesSolved || 0,
        lastActiveDate: data.lastActiveDate || null,
        streak: data.streak || 0,
        completedTopicIds: data.completedTopicIds || [],
        dailyChallengeCompletedDate: data.dailyChallengeCompletedDate || null,
        attemptedPuzzleIds: data.attemptedPuzzleIds || [],
        accountCreatedAt: data.accountCreatedAt || new Date().toISOString(),
        lastAnnualPromptDate: data.lastAnnualPromptDate || null,
        annualPromptDismissed: !!data.annualPromptDismissed,
      };

      const streakData = recordStreakActivity(newState);
      setState({ ...newState, ...streakData });
      return { success: true };
    } catch {
      return { success: false, error: "Network error during account creation. Please try again." };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // proceed with client logout regardless of network error
    } finally {
      setState(defaultUnauthenticatedState);
    }
  }, []);

  const saveOnboarding = useCallback((patch: Partial<OnboardingProfile>) => {
    setState((s) => ({
      ...s,
      onboarding: { ...s.onboarding, ...patch },
    }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((s) => ({
      ...s,
      onboarding: { ...s.onboarding, completed: true },
      user: {
        ...s.user,
        academicLevel: s.onboarding.grade ? `Grade ${s.onboarding.grade}` : s.user.academicLevel,
        preferredSubjects: s.onboarding.subjects.length
          ? s.onboarding.subjects
          : s.user.preferredSubjects,
      },
    }));
  }, []);

  const addSolvedQuestion = useCallback((q: SolvedQuestion) => {
    setState((s) => {
      const streakData = recordStreakActivity(s);
      return { ...s, ...streakData, history: [q, ...s.history], xp: s.xp + 20 };
    });
  }, []);

  const updateSolvedQuestion = useCallback((id: string, patch: Partial<SolvedQuestion>) => {
    setState((s) => ({
      ...s,
      history: s.history.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      history: s.history.map((q) => (q.id === id ? { ...q, saved: !q.saved } : q)),
    }));
  }, []);

  const removeFromHistory = useCallback((id: string) => {
    setState((s) => ({ ...s, history: s.history.filter((q) => q.id !== id) }));
  }, []);

  const addQuizResult = useCallback((r: QuizResult) => {
    setState((s) => {
      const streakData = recordStreakActivity(s);
      return {
        ...s,
        ...streakData,
        quizResults: [r, ...s.quizResults],
        xp: s.xp + r.score * 5,
      };
    });
  }, []);

  const addNote = useCallback((note: Omit<PersonalNote, "id" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString();
    const newNote: PersonalNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    setState((s) => ({ ...s, notes: [newNote, ...s.notes] }));
  }, []);

  const updateNote = useCallback((id: string, patch: Partial<PersonalNote>) => {
    const now = new Date().toISOString();
    setState((s) => ({
      ...s,
      notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: now } : n)),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) }));
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((s) => {
      const patchGrade = patch.academicLevel ? parseInt(patch.academicLevel.replace(/\D/g, ""), 10) : undefined;
      return {
        ...s,
        user: { ...s.user, ...patch },
        onboarding: patchGrade !== undefined ? { ...s.onboarding, grade: patchGrade } : s.onboarding,
      };
    });
  }, []);

  const addXp = useCallback((amount: number) => {
    setState((s) => ({ ...s, xp: s.xp + amount }));
  }, []);

  const markTopicStarted = useCallback((topicId: string) => {
    setState((s) => {
      const streakData = recordStreakActivity(s);
      return s.completedTopicIds.includes(topicId)
        ? { ...s, ...streakData }
        : { ...s, ...streakData, completedTopicIds: [...s.completedTopicIds, topicId], xp: s.xp + 5 };
    });
  }, []);

  const recordPuzzleAttempt = useCallback((puzzleId: string) => {
    if (!puzzleId) return;
    setState((s) => ({
      ...s,
      attemptedPuzzleIds: s.attemptedPuzzleIds.includes(puzzleId)
        ? s.attemptedPuzzleIds
        : [...s.attemptedPuzzleIds, puzzleId],
    }));
  }, []);

  const solvePuzzle = useCallback((xpReward: number, puzzleId?: string) => {
    setState((s) => {
      const streakData = recordStreakActivity(s);
      return {
        ...s,
        ...streakData,
        puzzlesSolved: s.puzzlesSolved + 1,
        xp: s.xp + xpReward,
        attemptedPuzzleIds: puzzleId && !s.attemptedPuzzleIds.includes(puzzleId)
          ? [...s.attemptedPuzzleIds, puzzleId]
          : s.attemptedPuzzleIds,
      };
    });
  }, []);

  const completeDailyChallenge = useCallback((xpReward: number) => {
    const today = new Date().toDateString();
    setState((s) => {
      const streakData = recordStreakActivity(s);
      return {
        ...s,
        ...streakData,
        dailyChallengeCompletedDate: today,
        xp: s.xp + xpReward,
      };
    });
  }, []);

  const isAnnualDeletionDue = useMemo(() => {
    if (!state.isAuthenticated || state.annualPromptDismissed) return false;
    const createdTime = state.accountCreatedAt ? new Date(state.accountCreatedAt).getTime() : 0;
    const lastPromptTime = state.lastAnnualPromptDate ? new Date(state.lastAnnualPromptDate).getTime() : createdTime;
    if (!createdTime) return false;
    const current = new Date().getTime();
    return (current - createdTime >= ONE_YEAR_MS) || (current - lastPromptTime >= ONE_YEAR_MS);
  }, [state.isAuthenticated, state.accountCreatedAt, state.lastAnnualPromptDate, state.annualPromptDismissed]);

  const confirmAnnualDataDeletion = useCallback((deleteData: boolean) => {
    const nowIso = new Date().toISOString();
    if (deleteData) {
      setState((s) => ({
        ...s,
        history: [],
        quizResults: [],
        completedTopicIds: [],
        puzzlesSolved: 0,
        attemptedPuzzleIds: [],
        dailyChallengeCompletedDate: null,
        accountCreatedAt: nowIso,
        lastAnnualPromptDate: nowIso,
        annualPromptDismissed: true,
      }));
    } else {
      setState((s) => ({
        ...s,
        lastAnnualPromptDate: nowIso,
        annualPromptDismissed: true,
      }));
    }
    setAnnualModalOpen(false);
  }, []);

  const dismissAnnualPrompt = useCallback(() => {
    setState((s) => ({ ...s, annualPromptDismissed: true }));
    setAnnualModalOpen(false);
  }, []);

  const triggerAnnualPromptManually = useCallback(() => {
    setState((s) => ({ ...s, annualPromptDismissed: false }));
    setAnnualModalOpen(true);
  }, []);

  const topicStrengths: TopicStrength[] = useMemo(() => {
    const map = new Map<string, TopicStrength>();
    state.history.forEach((q) => {
      const key = q.analysis.topic;
      if (!map.has(key)) {
        map.set(key, {
          topic: key,
          subject: q.analysis.subject,
          level: "Developing",
          accuracy: 70,
        });
      }
    });
    state.quizResults.forEach((r) => {
      const acc = Math.round((r.score / r.total) * 100);
      const level: TopicStrength["level"] =
        acc >= 80 ? "Strong" : acc >= 55 ? "Developing" : "Needs Practice";
      map.set(r.topic, { topic: r.topic, subject: r.subject, level, accuracy: acc });
    });
    return Array.from(map.values());
  }, [state.history, state.quizResults]);

  const achievements = useMemo(
    () =>
      computeAchievements({
        questionsSolved: state.history.length,
        quizzesTaken: state.quizResults.length,
        topicsStarted: state.completedTopicIds.length,
        puzzlesSolved: state.puzzlesSolved,
        streak: state.streak,
      }),
    [state.history.length, state.quizResults.length, state.completedTopicIds.length, state.puzzlesSolved, state.streak]
  );

  const level = useMemo(() => levelForXp(state.xp), [state.xp]);

  const value: AppContextValue = {
    ...state,
    login,
    signup,
    logout,
    saveOnboarding,
    completeOnboarding,
    addSolvedQuestion,
    updateSolvedQuestion,
    toggleSaved,
    removeFromHistory,
    addQuizResult,
    addNote,
    updateNote,
    deleteNote,
    updateProfile,
    addXp,
    markTopicStarted,
    solvePuzzle,
    recordPuzzleAttempt,
    completeDailyChallenge,
    confirmAnnualDataDeletion,
    triggerAnnualPromptManually,
    dismissAnnualPrompt,
    isAnnualDeletionDue,
    annualModalOpen,
    setAnnualModalOpen,
    topicStrengths,
    achievements,
    level,
    ready,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export type { Subject };
