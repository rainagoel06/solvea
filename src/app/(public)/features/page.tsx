import {
  BarChart3,
  BookOpen,
  Brain,
  FileText,
  Gamepad2,
  LayoutGrid,
  MessageCircleQuestion,
  Sparkles,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const sections = [
  {
    icon: Brain,
    title: "Smart Question Analysis",
    body: "Every question is automatically read for subject, topic, question type, difficulty, keywords and the concepts and formulas involved — before a single step is solved.",
  },
  {
    icon: Upload,
    title: "Multi-format questions",
    body: "Type a question, upload a photo, or attach a PDF. Solvea reads all three and treats them the same way from that point on.",
  },
  {
    icon: FileText,
    title: "Step-by-step solutions",
    body: "Every solution is structured as Approach → Step 1 → Step 2 → Step 3 → Final Answer, never a single wall of generated text.",
  },
  {
    icon: MessageCircleQuestion,
    title: "Understanding actions",
    body: "On any step, ask Solvea to explain it, simplify it, show another method, explain why it's correct, give an example, or quiz you on it.",
  },
  {
    icon: LayoutGrid,
    title: "Quiz Centre",
    body: "Quick, Topic, Mixed, Revision and Exam Mode quizzes with 5, 10 or 20 questions, filterable by subject, topic and difficulty.",
  },
  {
    icon: Gamepad2,
    title: "Play & Learn",
    body: "Number patterns, missing numbers, debug-the-code, word puzzles and more — a Puzzle Zone for every subject.",
  },
  {
    icon: BarChart3,
    title: "Learning Progress",
    body: "Questions solved, topics practiced, quiz accuracy and subject mastery — tracked automatically as you use Solvea.",
  },
  {
    icon: BookOpen,
    title: "Curriculum-matched",
    body: "Choose your board and grade once. Subjects, topics and explanations are matched to that context from then on.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      <Badge tone="lilac" className="mb-4">
        <Sparkles className="size-3.5" /> Features
      </Badge>
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        A complete way to actually understand your work
      </h1>
      <p className="mt-4 max-w-2xl text-muted">
        Solvea is built around understanding first, answers second. Here&apos;s
        everything inside the platform.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {sections.map((s) => (
          <Card key={s.title} hover>
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <s.icon className="size-5" />
            </span>
            <h3 className="mt-4 font-bold text-ink">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
