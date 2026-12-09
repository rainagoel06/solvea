"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, BookmarkCheck, Send, Trash2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { DifficultyBadge, Badge } from "@/components/ui/Badge";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { UnderstandingActions } from "@/components/solvea/UnderstandingActions";
import { useApp } from "@/context/AppContext";
import { generateSimilarQuestions } from "@/lib/services/mock-ai";
import { Difficulty, UnderstandingNote } from "@/lib/types";
import { SubjectIcon } from "@/components/ui/SubjectIcon";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/utils";

const followUpPrompts = [
  "Why did we use this formula?",
  "Explain step 2 more simply.",
  "Can you solve it another way?",
  "Give me a similar example.",
];

export default function SolutionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { history, toggleSaved, removeFromHistory, updateSolvedQuestion, onboarding, user } = useApp();
  const { showToast } = useToast();
  const router = useRouter();

  const question = history.find((q) => q.id === id);
  const [followUp, setFollowUp] = useState("");
  const [conversation, setConversation] = useState<{ role: "user" | "solvea"; text: string }[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingStepId, setLoadingStepId] = useState<string | null>(null);
  const [practiceDifficulty, setPracticeDifficulty] = useState<Difficulty>("Easy");

  if (!question) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-muted">This question couldn&apos;t be found.</p>
        <Link href="/ask">
          <Button variant="outline">Ask a new question</Button>
        </Link>
      </div>
    );
  }

  const notesByStep = question.understandingNotes.reduce<Record<string, UnderstandingNote[]>>((acc, n) => {
    acc[n.stepId] = acc[n.stepId] ? [...acc[n.stepId], n] : [n];
    return acc;
  }, {});

  async function handleAction(stepId: string, kind: UnderstandingNote["kind"]) {
    if (!question) return;
    const step = question.steps.find((s) => s.id === stepId);
    if (!step) return;

    setLoadingStepId(`${stepId}-${kind}`);

    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "explain_step",
          question: question.question,
          stepTitle: step.title,
          stepContent: step.content,
          kind,
          subject: question.analysis.subject,
          board: onboarding.board ?? "CBSE",
          grade: onboarding.grade ?? 8,
          stream: user.stream || onboarding.stream,
        }),
      });

      const data = await res.json();

      if (res.ok && data.content) {
        updateSolvedQuestion(question.id, {
          understandingNotes: [...question.understandingNotes, { stepId, kind, content: data.content }],
        });
      } else {
        showToast(data.error || "Could not fetch AI step breakdown.", "error");
      }
    } catch {
      showToast("Network error getting AI step explanation.", "error");
    } finally {
      setLoadingStepId(null);
    }
  }

  async function handleFollowUpSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!followUp.trim() || !question || isChatLoading) return;
    const userMsg = followUp.trim();
    setFollowUp("");

    const newConv = [...conversation, { role: "user" as const, text: userMsg }];
    setConversation(newConv);
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "followup",
          question: question.question,
          approach: question.approach,
          finalAnswer: question.finalAnswer,
          subject: question.analysis.subject,
          topic: question.analysis.topic,
          history: conversation,
          prompt: userMsg,
          board: onboarding.board ?? "CBSE",
          state: onboarding.state,
          grade: onboarding.grade ?? 8,
          stream: user.stream || onboarding.stream,
        }),
      });

      const data = await res.json();

      if (res.ok && data.answer) {
        setConversation((c) => [...c, { role: "solvea", text: data.answer }]);
      } else {
        showToast(data.error || "Groq AI could not generate answer.", "error");
        setConversation((c) => [
          ...c,
          { role: "solvea", text: "⚠️ Error fetching response from Groq AI. Please check your connection and try again." },
        ]);
      }
    } catch {
      showToast("Network error connecting to Groq AI.", "error");
      setConversation((c) => [
        ...c,
        { role: "solvea", text: "⚠️ Network error calling Groq AI API. Please try again." },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  }

  const similar = generateSimilarQuestions(question.analysis).filter(
    (q) => q.difficulty === practiceDifficulty
  );

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link href="/library?tab=history" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
          <ArrowLeft className="size-4" /> Back
        </Link>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            icon={question.saved ? <BookmarkCheck className="size-4 text-accent" /> : <Bookmark className="size-4" />}
            onClick={() => {
              toggleSaved(question.id);
              showToast(question.saved ? "Removed from saved" : "Saved for later");
            }}
          >
            {question.saved ? "Saved" : "Save"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            icon={<Trash2 className="size-4" />}
            onClick={() => {
              removeFromHistory(question.id);
              showToast("Removed from history");
              router.push("/library?tab=history");
            }}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Question */}
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="lilac" className="inline-flex items-center gap-1">
            <SubjectIcon subject={question.analysis.subject} className="size-3.5" />
            <span>{question.analysis.subject}</span>
          </Badge>
          <Badge tone="neutral">{question.analysis.topic}</Badge>
          <DifficultyBadge difficulty={question.analysis.difficulty} />
          <span className="ml-auto text-xs text-muted">{formatDate(question.createdAt)}</span>
        </div>
        <p className="mt-4 text-lg font-semibold text-ink">{question.question}</p>
      </Card>

      {/* Approach */}
      <Card>
        <h2 className="font-bold text-ink">Approach</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink">{question.approach}</p>
      </Card>

      {/* Steps */}
      <div className="flex flex-col gap-4">
        {question.steps.map((step, i) => (
          <Card key={step.id}>
            <div className="flex items-start gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
                {i + 1}
              </span>
              <div className="flex-1">
                <h3 className="font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{step.content}</p>

                <div className="mt-3">
                  <UnderstandingActions
                    activeKinds={(notesByStep[step.id] ?? []).map((n) => n.kind)}
                    onAction={(kind) => handleAction(step.id, kind)}
                  />
                </div>

                {loadingStepId?.startsWith(step.id) && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-lilac-mist/60 p-3 text-xs text-muted animate-pulse">
                    <Loader2 className="size-3.5 animate-spin text-accent" />
                    <span>Asking Groq AI to explain this step...</span>
                  </div>
                )}

                {(notesByStep[step.id] ?? []).map((note, ni) => (
                  <div key={ni} className="mt-3 rounded-xl bg-accent-soft p-3 text-sm text-ink animate-fade-in">
                    <span className="block text-xs font-bold uppercase tracking-wider text-accent mb-1">
                      ⚡ Groq AI Breakdown
                    </span>
                    {note.content}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Final answer */}
      <Card className="bg-ink-gradient text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Final Answer</p>
        <p className="mt-2 text-xl font-extrabold">{question.finalAnswer}</p>
      </Card>

      {/* Follow-up */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-ink">Still confused? Ask Solvea about this solution</h2>
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">
            ⚡ Groq AI Multi-Turn Chat
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {followUpPrompts.map((p) => (
            <Chip key={p} onClick={() => setFollowUp(p)}>
              {p}
            </Chip>
          ))}
        </div>

        {conversation.length > 0 && (
          <div className="mt-4 flex flex-col gap-3">
            {conversation.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-ink px-4 py-2.5 text-sm text-white"
                    : "mr-auto max-w-[85%] rounded-2xl rounded-tl-sm bg-lilac-mist px-4 py-2.5 text-sm text-ink"
                }
              >
                {m.text}
              </div>
            ))}
          </div>
        )}

        {isChatLoading && (
          <div className="mt-3 mr-auto flex items-center gap-2 rounded-2xl bg-lilac-mist px-4 py-2 text-xs font-semibold text-muted animate-pulse">
            <Loader2 className="size-3.5 animate-spin text-accent" />
            <span>Solvea AI is thinking…</span>
          </div>
        )}

        <form onSubmit={handleFollowUpSubmit} className="mt-4 flex gap-2">
          <Input
            className="flex-1"
            placeholder="Ask Solvea a follow-up question..."
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            disabled={isChatLoading}
          />
          <Button type="submit" icon={<Send className="size-4" />} disabled={!followUp.trim() || isChatLoading}>
            Send
          </Button>
        </form>
      </Card>

      {/* Similar questions */}
      <Card>
        <h2 className="font-bold text-ink">Practice Similar Questions</h2>
        <div className="mt-3 flex gap-2">
          {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => (
            <Chip key={d} active={practiceDifficulty === d} onClick={() => setPracticeDifficulty(d)}>
              {d}
            </Chip>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {similar.map((q) => (
            <div key={q.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
              <p className="text-sm text-ink">{q.question}</p>
              <Link href={`/ask?prefill=${encodeURIComponent(q.question)}`}>
                <Button size="sm" variant="outline">
                  Solve
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
