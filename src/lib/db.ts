// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./auth";
import type { UserProfile, OnboardingProfile, SolvedQuestion, QuizResult, PersonalNote, LearningGoal } from "./types";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  salt: string;
  created_at: string;
}

export interface SessionRecord {
  token: string;
  user_id: string;
  created_at: string;
  expires_at: string;
}

export interface FullUserData {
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

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "solvea.db");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let dbInstance: any = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getDb(): any {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(DB_PATH);
    initTables(dbInstance);
    seedDefaultUser(dbInstance);
  }
  return dbInstance;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function initTables(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_data (
      user_id TEXT PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

function getDefaultUserData(name: string, email: string, createdIso: string): FullUserData {
  return {
    user: {
      name,
      email,
      academicLevel: "Grade 8",
      preferredSubjects: ["Mathematics", "Science"],
      explanationPreference: "Standard",
      theme: "Lilac",
      notifications: true,
    },
    onboarding: {
      board: null,
      state: null,
      grade: null,
      subjects: [],
      goals: [],
      completed: false,
    },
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
    accountCreatedAt: createdIso,
    lastAnnualPromptDate: null,
    annualPromptDismissed: false,
  };
}

function getSeedDemoData(name: string, email: string, createdIso: string): FullUserData {
  const base = getDefaultUserData(name, email, createdIso);
  base.onboarding.completed = true;
  base.onboarding.board = "CBSE";
  base.onboarding.grade = 8;
  base.onboarding.subjects = ["Mathematics", "Science", "Computer Science"];
  base.onboarding.goals = ["Understand concepts" as LearningGoal, "Exam preparation" as LearningGoal];
  base.xp = 140;
  base.streak = 3;
  base.puzzlesSolved = 2;
  base.lastActiveDate = new Date().toDateString();

  base.history = [
    {
      id: "seed-1",
      question: "Solve the quadratic equation x² + 3x − 10 = 0 for all real values of x.",
      inputType: "text",
      analysis: {
        subject: "Mathematics",
        topic: "Quadratic Equations",
        questionType: "Problem Solving",
        difficulty: "Medium",
        concepts: ["Quadratic Formula", "Discriminant"],
      },
      approach: "Rewrite the equation in standard form ax² + bx + c = 0, then apply the quadratic formula.",
      steps: [
        { id: "step-1", title: "Identify the coefficients", content: "a = 1, b = 3, c = −10." },
        { id: "step-2", title: "Calculate the discriminant", content: "b² − 4ac = 9 + 40 = 49." },
        { id: "step-3", title: "Apply the quadratic formula", content: "x = (−3 ± √49) / 2 = (−3 ± 7) / 2." },
      ],
      finalAnswer: "x = 2 or x = −5",
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      saved: true,
      explanationLevel: "Standard",
      understandingNotes: [],
    },
    {
      id: "seed-2",
      question: "Write a recursive function to compute the factorial of a positive integer n.",
      inputType: "text",
      analysis: {
        subject: "Computer Science",
        topic: "Recursion",
        questionType: "Code Tracing",
        difficulty: "Medium",
        concepts: ["Base Case", "Recursive Case"],
      },
      approach: "Identify the base case that stops the recursion, then define the recursive case.",
      steps: [
        { id: "step-1", title: "Find the base case", content: "factorial(0) = 1 and factorial(1) = 1." },
        { id: "step-2", title: "Define the recursive case", content: "factorial(n) = n * factorial(n - 1) for n > 1." },
      ],
      finalAnswer: "factorial(5) = 120",
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      saved: false,
      explanationLevel: "Standard",
      understandingNotes: [],
    },
  ];

  base.quizResults = [
    {
      id: "qr-1",
      subject: "Mathematics",
      topic: "Quadratic Equations",
      difficulty: "Medium",
      quizType: "Topic Quiz",
      score: 8,
      total: 10,
      date: new Date(Date.now() - 86400000 * 2).toISOString(),
      weakTopics: ["Discriminant edge cases"],
    },
  ];

  base.notes = [
    {
      id: "note-1",
      title: "Newton's Laws Summary",
      content: "1st Law: Inertia — An object remains at rest or uniform motion unless acted upon by a net force.\n2nd Law: F = ma — Force equals mass times acceleration.\n3rd Law: Action & Reaction — Equal and opposite forces.",
      subject: "Physics",
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
    {
      id: "note-2",
      title: "Quadratic Equation Roots & Discriminant",
      content: "Standard Form: ax² + bx + c = 0\nQuadratic Formula: x = (-b ± √(b² - 4ac)) / 2a\nDiscriminant (D = b² - 4ac):\n- D > 0: Two distinct real roots\n- D = 0: Two equal real roots\n- D < 0: No real roots",
      subject: "Mathematics",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ];

  return base;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function seedDefaultUser(db: any) {
  const existingStmt = db.prepare("SELECT * FROM users WHERE email = ?");
  const existing = existingStmt.get("aarav@example.com") as UserRecord | undefined;

  if (!existing) {
    const demoId = "user-demo-aarav";
    const demoName = "Aarav Sharma";
    const demoEmail = "aarav@example.com";
    const { hash, salt } = hashPassword("password123");
    const createdIso = new Date().toISOString();

    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, salt, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertUser.run(demoId, demoName, demoEmail, hash, salt, createdIso);

    const demoData = getSeedDemoData(demoName, demoEmail, createdIso);
    const insertData = db.prepare(`
      INSERT INTO user_data (user_id, data_json, updated_at)
      VALUES (?, ?, ?)
    `);
    insertData.run(demoId, JSON.stringify(demoData), createdIso);
  }
}

export function getUserByEmail(email: string): UserRecord | null {
  const db = getDb();
  const stmt = db.prepare("SELECT * FROM users WHERE email = ?");
  const row = stmt.get(email.trim().toLowerCase()) as UserRecord | undefined;
  return row || null;
}

export function getUserById(id: string): UserRecord | null {
  const db = getDb();
  const stmt = db.prepare("SELECT * FROM users WHERE id = ?");
  const row = stmt.get(id) as UserRecord | undefined;
  return row || null;
}

export function createUser(name: string, email: string, passwordHash: string, salt: string): UserRecord {
  const db = getDb();
  const id = `user-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const createdIso = new Date().toISOString();
  const normalizedEmail = email.trim().toLowerCase();

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, salt, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertUser.run(id, name.trim(), normalizedEmail, passwordHash, salt, createdIso);

  const initialData = getDefaultUserData(name.trim(), normalizedEmail, createdIso);
  const insertData = db.prepare(`
    INSERT INTO user_data (user_id, data_json, updated_at)
    VALUES (?, ?, ?)
  `);
  insertData.run(id, JSON.stringify(initialData), createdIso);

  return {
    id,
    name: name.trim(),
    email: normalizedEmail,
    password_hash: passwordHash,
    salt,
    created_at: createdIso,
  };
}

export function createSession(userId: string, token: string, durationMs: number = 7 * 24 * 60 * 60 * 1000): SessionRecord {
  const db = getDb();
  const now = new Date();
  const createdIso = now.toISOString();
  const expiresIso = new Date(now.getTime() + durationMs).toISOString();

  const insertStmt = db.prepare(`
    INSERT INTO sessions (token, user_id, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `);
  insertStmt.run(token, userId, createdIso, expiresIso);

  return {
    token,
    user_id: userId,
    created_at: createdIso,
    expires_at: expiresIso,
  };
}

export function getSessionUser(token: string): { user: UserRecord; userData: FullUserData } | null {
  if (!token) return null;
  const db = getDb();
  const stmt = db.prepare(`
    SELECT s.expires_at, u.*
    FROM sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ?
  `);
  const row = stmt.get(token) as (UserRecord & { expires_at: string }) | undefined;
  if (!row) return null;

  if (new Date(row.expires_at).getTime() < Date.now()) {
    deleteSession(token);
    return null;
  }

  const userData = getUserData(row.id);
  if (!userData) return null;

  return {
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      password_hash: row.password_hash,
      salt: row.salt,
      created_at: row.created_at,
    },
    userData,
  };
}

export function deleteSession(token: string): void {
  const db = getDb();
  const stmt = db.prepare("DELETE FROM sessions WHERE token = ?");
  stmt.run(token);
}

export function getUserData(userId: string): FullUserData | null {
  const db = getDb();
  const stmt = db.prepare("SELECT data_json FROM user_data WHERE user_id = ?");
  const row = stmt.get(userId) as { data_json: string } | undefined;
  if (!row) return null;

  try {
    return JSON.parse(row.data_json) as FullUserData;
  } catch {
    return null;
  }
}

export function saveUserData(userId: string, data: FullUserData): void {
  const db = getDb();
  const updatedIso = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO user_data (user_id, data_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      data_json = excluded.data_json,
      updated_at = excluded.updated_at
  `);
  stmt.run(userId, JSON.stringify(data), updatedIso);
}
