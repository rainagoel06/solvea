export type Subject =
  | "Mathematics"
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "Computer Science"
  | "Accountancy"
  | "Business Studies"
  | "Economics"
  | "History"
  | "Political Science"
  | "Geography"
  | "Psychology"
  | "Sociology"
  | "English"
  | "Science"
  | "Social Studies"
  | "General Academics";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type ExplanationLevel = "Simple" | "Standard" | "Detailed";

export type Board =
  | "CBSE"
  | "ICSE / ISC"
  | "NIOS"
  | "State Board"
  | "IB"
  | "Cambridge"
  | "Other";

export const BOARDS: Board[] = [
  "CBSE",
  "ICSE / ISC",
  "NIOS",
  "State Board",
  "IB",
  "Cambridge",
  "Other",
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Bihar",
  "Delhi",
  "Gujarat",
  "Karnataka",
  "Kerala",
  "Maharashtra",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
];

export type LearningGoal =
  | "Homework"
  | "Understand concepts"
  | "Exam preparation"
  | "Practice"
  | "Problem solving"
  | "General learning";

export const LEARNING_GOALS: LearningGoal[] = [
  "Homework",
  "Understand concepts",
  "Exam preparation",
  "Practice",
  "Problem solving",
  "General learning",
];

export type AcademicStream =
  | "Science with Computer Science"
  | "Medical (PCB)"
  | "Commerce"
  | "Arts / Humanities"
  | "General Science";

export const ACADEMIC_STREAMS: AcademicStream[] = [
  "Science with Computer Science",
  "Medical (PCB)",
  "Commerce",
  "Arts / Humanities",
  "General Science",
];

export interface OnboardingProfile {
  board: Board | null;
  state: string | null;
  grade: number | null;
  stream?: AcademicStream | null;
  subjects: Subject[];
  goals: LearningGoal[];
  completed: boolean;
}

export interface SolutionStep {
  id: string;
  title: string;
  content: string;
}

export interface UnderstandingNote {
  stepId: string;
  kind: "explain" | "simplify" | "method" | "why" | "example" | "similar" | "quiz";
  content: string;
}

export interface QuestionAnalysis {
  subject: Subject;
  topic: string;
  questionType: string;
  difficulty: Difficulty;
  concepts: string[];
}

export interface SolvedQuestion {
  id: string;
  question: string;
  inputType: "text" | "image" | "pdf";
  analysis: QuestionAnalysis;
  approach: string;
  steps: SolutionStep[];
  finalAnswer: string;
  createdAt: string;
  saved: boolean;
  explanationLevel: ExplanationLevel;
  understandingNotes: UnderstandingNote[];
}

export interface PracticeQuestion {
  id: string;
  question: string;
  difficulty: Difficulty;
  subject: Subject;
  topic: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type QuizType =
  | "Quick Quiz"
  | "Topic Quiz"
  | "Mixed Quiz"
  | "Revision Quiz"
  | "Exam Mode";

export interface QuizResult {
  id: string;
  subject: Subject;
  topic: string;
  difficulty: Difficulty;
  quizType: QuizType;
  score: number;
  total: number;
  date: string;
  weakTopics: string[];
}

export interface TopicStrength {
  topic: string;
  subject: Subject;
  level: "Strong" | "Developing" | "Needs Practice";
  accuracy: number;
}

export type StudentLevel =
  | "Explorer"
  | "Learner"
  | "Problem Solver"
  | "Thinker"
  | "Master";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
}

export interface Topic {
  id: string;
  name: string;
  subject: Subject;
  progress: number;
  difficulty: Difficulty;
  estMinutes: number;
  completed: boolean;
}

export interface SubjectProgress {
  subject: Subject;
  progress: number;
  topics: Topic[];
}

export type PuzzleType =
  | "Number Pattern"
  | "Missing Number"
  | "Equation Puzzle"
  | "Match the Concept"
  | "Sequence the Process"
  | "Debug the Code"
  | "Predict the Output"
  | "Word Puzzle"
  | "Sentence Arrangement";

export interface Puzzle {
  id: string;
  subject: Subject;
  type: PuzzleType;
  difficulty: Difficulty;
  prompt: string;
  choices?: string[];
  answer: string;
  hint: string;
  xp: number;
}

export interface DailyChallenge {
  date: string;
  question: string;
  difficulty: Difficulty;
  xpReward: number;
  timeLimitSec: number;
  completed: boolean;
}

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  subject: Subject;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  academicLevel: string;
  stream?: AcademicStream | null;
  preferredSubjects: Subject[];
  explanationPreference: ExplanationLevel;
  theme: "Light" | "Lilac";
  notifications: boolean;
}

