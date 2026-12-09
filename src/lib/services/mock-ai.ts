import {
  Difficulty,
  ExplanationLevel,
  PracticeQuestion,
  QuestionAnalysis,
  QuizQuestion,
  SolutionStep,
  Subject,
  UnderstandingNote,
} from "@/lib/types";
import { getQuizQuestions, getQuizQuestionsAsync } from "./quiz-bank";

// ---------------------------------------------------------------------------
// Solvea's mock reasoning engine.
//
// This module stands in for a real AI/API backend. It is intentionally
// isolated behind a small set of functions (analyzeQuestion, buildSolution,
// generateSimilarQuestions, buildQuiz, buildUnderstandingNote) so that a real
// model call can be swapped in later without touching any UI component.
// ---------------------------------------------------------------------------

interface Topic {
  subject: Subject;
  topic: string;
  questionType: string;
  difficulty: Difficulty;
  concepts: string[];
  keywords: string[];
  approach: string;
  steps: { title: string; content: string }[];
  finalAnswer: string;
}

const TOPICS: Topic[] = [
  {
    subject: "Mathematics",
    topic: "Quadratic Equations",
    questionType: "Problem Solving",
    difficulty: "Medium",
    concepts: ["Quadratic Formula", "Discriminant", "Factoring"],
    keywords: ["quadratic", "x^2", "x²", "parabola"],
    approach:
      "Rewrite the equation in standard form ax² + bx + c = 0, then apply the quadratic formula to isolate x.",
    steps: [
      {
        title: "Identify the coefficients",
        content:
          "Match the equation to ax² + bx + c = 0 and read off a, b and c. These three numbers are all the formula needs.",
      },
      {
        title: "Calculate the discriminant",
        content:
          "Compute b² − 4ac. Its sign tells you how many real solutions to expect before you even solve for x.",
      },
      {
        title: "Apply the quadratic formula",
        content:
          "Substitute a, b and the discriminant into x = (−b ± √(b² − 4ac)) / 2a and simplify the square root.",
      },
      {
        title: "Solve for both roots",
        content:
          "Evaluate the ± separately to get the two (or one repeated) solutions for x, then simplify each fraction.",
      },
    ],
    finalAnswer: "x = 2 or x = −5",
  },
  {
    subject: "Mathematics",
    topic: "Derivatives",
    questionType: "Calculation",
    difficulty: "Medium",
    concepts: ["Power Rule", "Chain Rule", "Rate of Change"],
    keywords: ["derivative", "differentiate", "dy/dx", "d/dx"],
    approach:
      "Apply the relevant differentiation rule term by term, then simplify the resulting expression.",
    steps: [
      {
        title: "Break the function into terms",
        content:
          "Split the expression into individual terms so each can be differentiated on its own.",
      },
      {
        title: "Apply the power rule",
        content:
          "For each term xⁿ, bring the exponent down as a coefficient and reduce the exponent by one.",
      },
      {
        title: "Combine the results",
        content:
          "Add the differentiated terms back together to form the complete derivative.",
      },
    ],
    finalAnswer: "f'(x) = 3x² − 4x + 2",
  },
  {
    subject: "Computer Science",
    topic: "Recursion",
    questionType: "Code Tracing",
    difficulty: "Medium",
    concepts: ["Base Case", "Recursive Case", "Call Stack"],
    keywords: ["recursion", "recursive", "factorial", "fibonacci"],
    approach:
      "Identify the base case that stops the recursion, then trace how each call builds on a smaller version of the problem.",
    steps: [
      {
        title: "Find the base case",
        content:
          "Look for the condition where the function returns directly without calling itself again — this stops infinite recursion.",
      },
      {
        title: "Trace the recursive case",
        content:
          "Follow how the function calls itself with a smaller input, and note what each call contributes to the final result.",
      },
      {
        title: "Unwind the call stack",
        content:
          "Once the base case is hit, work back up the stack, combining each returned value until you reach the original call.",
      },
    ],
    finalAnswer: "The function returns 120 for factorial(5)",
  },
  {
    subject: "Computer Science",
    topic: "Binary Trees",
    questionType: "Conceptual",
    difficulty: "Medium",
    concepts: ["Traversal", "Node Structure", "Height"],
    keywords: ["binary tree", "tree traversal", "inorder", "preorder", "postorder", "bst"],
    approach:
      "Visualize the tree structure first, then apply the requested traversal order (in-order, pre-order, or post-order).",
    steps: [
      {
        title: "Draw the tree structure",
        content:
          "Sketch each node with its left and right children so the relationships are clear before traversing.",
      },
      {
        title: "Apply the traversal rule",
        content:
          "For in-order: visit left subtree, then the node, then right subtree. Apply this rule recursively at every node.",
      },
      {
        title: "Record the visit order",
        content:
          "List nodes in the order they are visited to produce the final traversal sequence.",
      },
    ],
    finalAnswer: "In-order traversal: 2, 5, 8, 10, 13, 16",
  },
  {
    subject: "Physics",
    topic: "Newton's Laws of Motion",
    questionType: "Problem Solving",
    difficulty: "Medium",
    concepts: ["Net Force", "Acceleration", "Free Body Diagram"],
    keywords: ["force", "newton", "acceleration", "mass", "friction"],
    approach:
      "Draw a free body diagram to find the net force acting on the object, then apply F = ma.",
    steps: [
      {
        title: "Draw the free body diagram",
        content:
          "List every force acting on the object — gravity, normal force, applied force, friction — with direction and magnitude.",
      },
      {
        title: "Find the net force",
        content:
          "Sum the forces along the direction of motion, being careful with signs for forces acting in opposite directions.",
      },
      {
        title: "Apply Newton's second law",
        content:
          "Use F_net = ma to solve for the unknown, rearranging the formula as needed.",
      },
    ],
    finalAnswer: "a = 2.5 m/s²",
  },
  {
    subject: "Chemistry",
    topic: "Balancing Chemical Equations",
    questionType: "Problem Solving",
    difficulty: "Easy",
    concepts: ["Conservation of Mass", "Coefficients", "Reactants and Products"],
    keywords: ["balance", "equation", "reactant", "product", "chemical"],
    approach:
      "Count the atoms of each element on both sides, then adjust coefficients until they match.",
    steps: [
      {
        title: "List atoms on each side",
        content:
          "Write out how many atoms of each element appear on the reactant side and the product side.",
      },
      {
        title: "Balance one element at a time",
        content:
          "Start with the most complex molecule and adjust coefficients so that element's count matches on both sides.",
      },
      {
        title: "Check every element",
        content:
          "Recount all elements after each change until every one balances, then use the smallest whole-number ratio.",
      },
    ],
    finalAnswer: "2H₂ + O₂ → 2H₂O",
  },
  {
    subject: "Biology",
    topic: "Cellular Respiration",
    questionType: "Conceptual",
    difficulty: "Medium",
    concepts: ["Glycolysis", "Krebs Cycle", "ATP Production"],
    keywords: ["cellular respiration", "mitochondria", "atp", "glycolysis"],
    approach:
      "Walk through the three stages in order, tracking where energy (ATP) is produced at each point.",
    steps: [
      {
        title: "Glycolysis in the cytoplasm",
        content:
          "Glucose is split into two pyruvate molecules, producing a small net gain of ATP without needing oxygen.",
      },
      {
        title: "The Krebs cycle",
        content:
          "Pyruvate enters the mitochondria and is broken down further, releasing carbon dioxide and generating electron carriers.",
      },
      {
        title: "Electron transport chain",
        content:
          "The electron carriers power a chain of reactions that produces the majority of the cell's ATP.",
      },
    ],
    finalAnswer: "Net yield: approximately 30–32 ATP per glucose molecule",
  },
];

const GENERIC_TOPIC: Topic = {
  subject: "General Academics",
  topic: "General Problem Solving",
  questionType: "Problem Solving",
  difficulty: "Medium",
  concepts: ["Structured Reasoning"],
  keywords: [],
  approach:
    "Break the question into smaller parts, work through each one in order, and check that the final result answers what was asked.",
  steps: [
    {
      title: "Understand what is being asked",
      content:
        "Restate the question in your own words and identify exactly what value or explanation is required.",
    },
    {
      title: "Identify the relevant information",
      content:
        "List the facts, numbers, or rules given in the question that are needed to reach the answer.",
    },
    {
      title: "Work through the solution",
      content:
        "Apply the relevant method step by step, showing your reasoning so each move follows from the last.",
    },
  ],
  finalAnswer: "See the reasoning above for the complete solution.",
};

function detectTopic(question: string, subjectHint?: Subject): Topic {
  const lower = question.toLowerCase();
  const candidates =
    subjectHint && subjectHint !== ("Auto Detect" as Subject)
      ? TOPICS.filter((t) => t.subject === subjectHint)
      : TOPICS;

  for (const topic of candidates.length ? candidates : TOPICS) {
    if (topic.keywords.some((kw) => lower.includes(kw))) {
      return topic;
    }
  }
  if (subjectHint && candidates.length) {
    return { ...candidates[0] };
  }
  return GENERIC_TOPIC;
}

function difficultyFromLength(question: string, base: Difficulty): Difficulty {
  if (question.length < 40) return "Easy";
  if (question.length > 160) return "Hard";
  return base;
}

export function analyzeQuestion(
  question: string,
  subjectHint?: Subject
): QuestionAnalysis {
  const topic = detectTopic(question, subjectHint);
  return {
    subject: topic.subject,
    topic: topic.topic,
    questionType: topic.questionType,
    difficulty: difficultyFromLength(question, topic.difficulty),
    concepts: topic.concepts,
  };
}

function levelAdjust(content: string, level: ExplanationLevel): string {
  if (level === "Simple") {
    const firstSentence = content.split(". ")[0];
    return firstSentence.endsWith(".") ? firstSentence : `${firstSentence}.`;
  }
  if (level === "Detailed") {
    return `${content} Take a moment to double-check this step before moving on — it's the foundation for what follows.`;
  }
  return content;
}

export function buildSolution(
  question: string,
  analysis: QuestionAnalysis,
  level: ExplanationLevel
): { approach: string; steps: SolutionStep[]; finalAnswer: string } {
  const topic =
    TOPICS.find((t) => t.topic === analysis.topic) ?? GENERIC_TOPIC;

  const steps: SolutionStep[] = topic.steps.map((s, i) => ({
    id: `step-${i + 1}`,
    title: s.title,
    content: levelAdjust(s.content, level),
  }));

  return {
    approach: topic.approach,
    steps,
    finalAnswer: topic.finalAnswer,
  };
}

export function buildUnderstandingNote(
  step: SolutionStep,
  kind: UnderstandingNote["kind"]
): string {
  switch (kind) {
    case "explain":
      return `In plain terms: ${step.content}`;
    case "simplify":
      return `Simply put — ${step.title.toLowerCase()} means doing the smallest possible version of this step first, then repeating the same idea until you're done.`;
    case "method":
      return `An alternative approach: instead of "${step.title.toLowerCase()}", try working backward from the final answer and checking which values make each step true.`;
    case "why":
      return `This step is valid because it follows directly from the definitions and rules for this topic — each later step depends on it being correct.`;
    default:
      return step.content;
  }
}

export function generateSimilarQuestions(
  analysis: QuestionAnalysis
): PracticeQuestion[] {
  const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];
  return difficulties.map((difficulty, i) => ({
    id: `sq-${analysis.topic}-${difficulty}-${i}`.replace(/\s+/g, "-"),
    question: `${difficulty} practice question on ${analysis.topic.toLowerCase()} — variation ${
      i + 1
    } of the concept you just solved.`,
    difficulty,
    subject: analysis.subject,
    topic: analysis.topic,
  }));
}

export function buildQuiz(
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  count: number
): QuizQuestion[] {
  return getQuizQuestions(subject, topic, difficulty, count);
}

export async function buildQuizAsync(
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  count: number,
  context?: {
    board?: string | null;
    state?: string | null;
    grade?: number | null;
    stream?: string | null;
    quizType?: string | null;
    excludedQuestions?: string[];
  }
): Promise<QuizQuestion[]> {
  return getQuizQuestionsAsync(subject, topic, difficulty, count, context);
}

export function followUpAnswer(question: string, prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes("simpl")) {
    return "Think of it in the smallest possible terms: focus only on the numbers or variables directly involved in this step, ignore everything else for a moment, and the pattern becomes much clearer.";
  }
  if (lower.includes("another") || lower.includes("different")) {
    return "Yes — you can also work backward from the final answer, substituting it into the original question to verify each step holds true in reverse.";
  }
  if (lower.includes("why")) {
    return "This approach works because it directly follows from the definitions for this topic. Each step preserves the equality or logical truth of the one before it.";
  }
  if (lower.includes("similar") || lower.includes("example")) {
    return "Sure — try applying the same three-step approach to a version of this question with slightly different numbers. The method stays identical.";
  }
  return "Good question — walking through the approach again slowly: focus on one step at a time, confirm it makes sense, and only then move to the next.";
}
