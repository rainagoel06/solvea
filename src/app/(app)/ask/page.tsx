"use client";

import React, { Suspense, useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  Send,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  Trash2,
  Loader2,
  Bot,
  ArrowRight,
  Copy,
  Check,
  BookOpen,
  Lightbulb,
  Calculator,
  Brain,
  Zap,
  Target,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { useApp } from "@/context/AppContext";
import { subjectsForGrade } from "@/lib/services/curriculum";
import { AcademicStream, Board, SolvedQuestion, Subject } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { SubjectIcon } from "@/components/ui/SubjectIcon";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "solvea";
  text: string;
  isStreaming?: boolean;
  error?: string;
  timestamp: string;
  questionId?: string;
}

// Clean Markdown & Math formatting parser using Solvea design system tokens
function formatInlineText(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-extrabold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={i} className="italic text-ink-soft">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={i} className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function SimpleMarkdown({ content }: { content: string }) {
  if (!content) return null;

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];
  let codeBlockLang = "";

  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <div key={`code-${index}`} className="my-3 overflow-x-auto rounded-xl bg-ink p-3.5 text-xs text-white font-mono border border-border shadow-inner">
            {codeBlockLang && (
              <div className="mb-2 text-[10px] uppercase font-bold tracking-wider text-lilac-soft border-b border-white/10 pb-1">
                {codeBlockLang}
              </div>
            )}
            <pre className="whitespace-pre leading-relaxed">{codeBlockLines.join("\n")}</pre>
          </div>
        );
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
        codeBlockLang = line.trim().replace(/^```/, "").trim();
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      return;
    }

    if (line.startsWith("### ")) {
      elements.push(
        <h4 key={index} className="mt-3.5 mb-1.5 text-sm font-extrabold text-ink">
          {formatInlineText(line.replace("### ", ""))}
        </h4>
      );
      return;
    }
    if (line.startsWith("## ")) {
      elements.push(
        <h3 key={index} className="mt-4 mb-2 text-base font-extrabold text-ink">
          {formatInlineText(line.replace("## ", ""))}
        </h3>
      );
      return;
    }
    if (line.startsWith("# ")) {
      elements.push(
        <h2 key={index} className="mt-4 mb-2 text-lg font-black text-ink">
          {formatInlineText(line.replace("# ", ""))}
        </h2>
      );
      return;
    }

    const numMatch = line.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      elements.push(
        <div key={index} className="my-1.5 flex items-start gap-2 text-xs sm:text-sm text-ink leading-relaxed">
          <span className="shrink-0 flex size-5 items-center justify-center rounded-full bg-accent-soft text-[11px] font-extrabold text-ink mt-0.5">
            {numMatch[1]}
          </span>
          <div className="flex-1">{formatInlineText(numMatch[2])}</div>
        </div>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*]\s+(.*)/);
    if (bulletMatch) {
      elements.push(
        <div key={index} className="my-1 flex items-start gap-2 text-xs sm:text-sm text-ink leading-relaxed pl-1">
          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
          <div className="flex-1">{formatInlineText(bulletMatch[1])}</div>
        </div>
      );
      return;
    }

    if (!line.trim()) {
      elements.push(<div key={index} className="h-1.5" />);
      return;
    }

    elements.push(
      <p key={index} className="my-1 text-xs sm:text-sm text-ink leading-relaxed whitespace-pre-wrap">
        {formatInlineText(line)}
      </p>
    );
  });

  if (inCodeBlock && codeBlockLines.length > 0) {
    elements.push(
      <div key="code-ongoing" className="my-3 overflow-x-auto rounded-xl bg-ink p-3.5 text-xs text-white font-mono border border-border shadow-inner">
        {codeBlockLang && (
          <div className="mb-2 text-[10px] uppercase font-bold tracking-wider text-lilac-soft border-b border-white/10 pb-1">
            {codeBlockLang}
          </div>
        )}
        <pre className="whitespace-pre leading-relaxed">{codeBlockLines.join("\n")}</pre>
      </div>
    );
  }

  return <div className="space-y-0.5">{elements}</div>;
}

function AskPageInner() {
  const { user, onboarding, history, addSolvedQuestion, toggleSaved } = useApp();
  const { showToast } = useToast();
  const searchParams = useSearchParams();

  const grade = onboarding.grade ?? 12;
  const board: Board = onboarding.board ?? "CBSE";
  const activeStream: AcademicStream = (user.stream || onboarding.stream || "Medical (PCB)") as AcademicStream;

  // Dynamic subjects based strictly on student's Grade + Board + Stream
  const curriculumSubjects = subjectsForGrade(grade, activeStream, board);

  const paramSubject = searchParams.get("subject");
  const [selectedSubject, setSelectedSubject] = useState<string>(
    paramSubject || curriculumSubjects[0] || "Physics"
  );
  const [question, setQuestion] = useState(searchParams.get("prefill") ?? "");

  useEffect(() => {
    const s = searchParams.get("subject");
    if (s && (curriculumSubjects as string[]).includes(s)) {
      setSelectedSubject(s);
    }
    const prefill = searchParams.get("prefill");
    if (prefill) {
      setQuestion(prefill);
    }
  }, [searchParams, curriculumSubjects]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Suggested questions state
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [isSuggestingQuestions, setIsSuggestingQuestions] = useState(false);
  const [suggestedQuestionsError, setSuggestedQuestionsError] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isGenerating]);

  // Fetch suggested questions whenever selectedSubject changes
  const fetchSuggestedQuestions = useCallback(
    async (subj: string) => {
      setIsSuggestingQuestions(true);
      setSuggestedQuestionsError(false);
      setSuggestedQuestions([]);

      try {
        const res = await fetch("/api/groq", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "suggest_questions",
            subject: subj,
            grade,
            board,
            stream: activeStream,
          }),
        });

        const data = await res.json();
        if (res.ok && Array.isArray(data.questions) && data.questions.length > 0) {
          setSuggestedQuestions(data.questions);
        } else {
          setSuggestedQuestionsError(true);
        }
      } catch {
        setSuggestedQuestionsError(true);
      } finally {
        setIsSuggestingQuestions(false);
      }
    },
    [grade, board, activeStream]
  );

  useEffect(() => {
    if (selectedSubject) {
      fetchSuggestedQuestions(selectedSubject);
    }
  }, [selectedSubject, fetchSuggestedQuestions]);

  // Handle sending a question to the Groq backend with real streaming
  async function handleSend(promptText?: string) {
    const textToSend = promptText ?? question.trim();
    if (!textToSend || isGenerating) return;

    const userMsgId = `usr-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const aiMsgId = `ai-${Date.now()}`;
    const aiMsg: ChatMessage = {
      id: aiMsgId,
      role: "solvea",
      text: "",
      isStreaming: true,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatHistory((prev) => [...prev, userMsg, aiMsg]);
    setQuestion("");
    setIsGenerating(true);

    const historyPayload = chatHistory.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    try {
      const res = await fetch("/api/groq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "solve",
          question: textToSend,
          subject: selectedSubject,
          board,
          state: onboarding.state,
          grade,
          stream: activeStream,
          history: historyPayload,
        }),
      });

      if (!res.ok) {
        let errText = "Failed to reach Groq AI.";
        try {
          const errJson = await res.json();
          if (errJson.error) errText = errJson.error;
        } catch {}

        setChatHistory((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, isStreaming: false, error: errText }
              : m
          )
        );
        return;
      }

      if (!res.body) {
        setChatHistory((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, isStreaming: false, error: "Empty response body received from AI backend." }
              : m
          )
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;

        setChatHistory((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? { ...m, text: accumulatedText, isStreaming: true }
              : m
          )
        );
      }

      const newQId = `q-${Date.now()}`;
      setChatHistory((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? { ...m, isStreaming: false, questionId: newQId }
            : m
        )
      );

      // Save question real-time to AppContext history
      if (accumulatedText.trim()) {
        addSolvedQuestion({
          id: newQId,
          question: textToSend,
          inputType: "text",
          analysis: {
            subject: (selectedSubject as Subject) || "Mathematics",
            topic: `${selectedSubject} Practice`,
            questionType: "Problem Solving",
            difficulty: "Medium",
            concepts: [selectedSubject],
          },
          approach: "Interactive AI Explanation & Step-by-Step Breakdown",
          steps: [
            {
              id: `step-${Date.now()}`,
              title: "Detailed Solution",
              content: accumulatedText,
            },
          ],
          finalAnswer: accumulatedText.slice(0, 180) + (accumulatedText.length > 180 ? "..." : ""),
          createdAt: new Date().toISOString(),
          saved: false,
          explanationLevel: user.explanationPreference || "Standard",
          understandingNotes: [],
        });
      }
    } catch (err: unknown) {
      setChatHistory((prev) =>
        prev.map((m) =>
          m.id === aiMsgId
            ? {
                ...m,
                isStreaming: false,
                error: err instanceof Error ? err.message : "Network error. Please check your connection and retry.",
              }
            : m
        )
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCopy(text: string, msgId: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    showToast("Answer copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (question.trim() && !isGenerating) {
        handleSend();
      }
    }
  }

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col gap-3 min-h-0 w-full pb-3">
      {/* 1. Header Section - Compact & Purposeful */}
      <div className="shrink-0 flex items-center justify-between gap-2 border-b border-border pb-2.5">
        <div>
          <h1 className="text-xl font-extrabold text-ink tracking-tight">
            Ask Solvea
          </h1>
          <p className="mt-0.5 text-xs text-muted font-medium">
            Your AI study companion for Grade {grade} · {board}
            {grade >= 11 && activeStream ? ` · ${activeStream}` : ""}
          </p>
        </div>

        {chatHistory.length > 0 && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-[11px] font-semibold text-muted border-border"
            icon={<Trash2 className="size-3" />}
            onClick={() => {
              setChatHistory([]);
              showToast("Chat history cleared.");
            }}
          >
            Clear Chat
          </Button>
        )}
      </div>

      {/* 2. Elegant Lightweight Subject Selector Chips */}
      <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {curriculumSubjects.map((sub) => {
          const isSelected = selectedSubject === sub;
          return (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 border",
                isSelected
                  ? "bg-ink border-ink text-white font-bold shadow-2xs"
                  : "bg-card border-border text-ink-soft hover:border-accent/40 hover:text-ink"
              )}
            >
              <SubjectIcon subject={sub} className="size-3.5" />
              <span>{sub}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Conversational Chat & Answer Area */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1 flex flex-col gap-3">
        {chatHistory.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center my-auto py-6 px-2 animate-fade-in">
            {/* Aesthetic Ambient Glowing Icon Badge */}
            <div className="relative mb-3">
              <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-accent/30 via-lilac-soft/40 to-accent/30 blur-md opacity-75 animate-pulse" />
              <div className="relative flex size-12 items-center justify-center rounded-2xl bg-card border border-accent/20 text-accent shadow-sm">
                <Sparkles className="size-6 text-accent" />
              </div>
            </div>

            {/* Pill Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft/70 border border-accent/20 text-[11px] font-bold text-accent mb-2.5 shadow-2xs">
              <Bot className="size-3" />
              <span>Grade {grade} · {board} AI Study Companion</span>
            </div>

            {/* Aesthetic Tagline Headline */}
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-ink">
              Ask anything, <span className="bg-gradient-to-r from-accent via-lilac-soft to-accent bg-clip-text text-transparent">understand everything.</span>
            </h2>
            <p className="mt-1 max-w-sm text-xs text-muted font-medium leading-relaxed">
              Select a subject above or pick a suggested question for <span className="font-bold text-ink">{selectedSubject}</span> below.
            </p>

            {/* Integrated Aesthetic Prompt Question Cards */}
            <div className="w-full max-w-xl mt-5 flex flex-col gap-2">
              <div className="flex items-center justify-between px-1 text-[11px] font-bold text-muted uppercase tracking-wider">
                <span>Try asking about <span className="text-accent font-extrabold">{selectedSubject}</span></span>
                {isSuggestingQuestions && (
                  <span className="flex items-center gap-1 font-semibold text-accent lowercase text-[10px]">
                    <Loader2 className="size-2.5 animate-spin" /> Preparing...
                  </span>
                )}
              </div>

              {isSuggestingQuestions ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-11 rounded-xl bg-lilac-mist/40 animate-pulse border border-border/40" />
                  ))}
                </div>
              ) : suggestedQuestionsError ? (
                <div className="flex items-center justify-between rounded-xl bg-danger-soft/40 px-3 py-2 text-xs text-danger border border-danger/20">
                  <span>Could not load suggestions for {selectedSubject}.</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-2 text-[10px] font-bold border-danger/30 text-danger"
                    icon={<RefreshCw className="size-2.5" />}
                    onClick={() => fetchSuggestedQuestions(selectedSubject)}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestedQuestions.slice(0, 4).map((q, idx) => (
                    <button
                      key={idx}
                      disabled={isGenerating}
                      onClick={() => handleSend(q)}
                      className="group flex items-center justify-between p-3 text-left rounded-xl border border-border/70 bg-card hover:border-accent/50 hover:bg-accent-soft/30 hover:shadow-2xs transition-all duration-200 cursor-pointer text-xs font-medium text-ink disabled:opacity-50"
                    >
                      <span className="line-clamp-2 pr-2 leading-snug group-hover:text-accent transition-colors">
                        {q}
                      </span>
                      <ArrowRight className="size-3.5 shrink-0 text-accent/60 group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {chatHistory.map((msg) => (
          <React.Fragment key={msg.id}>
            {/* Student Question Bubble */}
            {msg.role === "user" && (
              <div className="ml-auto max-w-[85%] flex flex-col items-end gap-0.5 animate-fade-in">
                <span className="text-[10px] font-bold text-muted uppercase tracking-wider pr-1">Student</span>
                <div className="rounded-2xl rounded-tr-xs bg-ink px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-2xs">
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                </div>
                <span className="text-[9px] text-muted font-medium pr-1">{msg.timestamp}</span>
              </div>
            )}

            {/* Ask Solvea Tutor Response Block */}
            {msg.role === "solvea" && (
              <div className="mr-auto max-w-[95%] w-full flex flex-col gap-1 animate-fade-in">
                <div className="flex items-center justify-between mb-0.5">
                  <div className="flex items-center gap-1.5">
                    <div className="flex size-5 items-center justify-center rounded-md bg-accent text-white shadow-2xs">
                      <Bot className="size-3" />
                    </div>
                    <span className="text-xs font-bold text-ink">Ask Solvea</span>
                    {msg.isStreaming && (
                      <span className="flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">
                        <Loader2 className="size-2.5 animate-spin" /> Solving...
                      </span>
                    )}
                  </div>

                  {!msg.isStreaming && msg.text && (
                    <div className="flex items-center gap-1.5">
                      {msg.questionId && (
                        <button
                          onClick={() => {
                            if (msg.questionId) {
                              toggleSaved(msg.questionId);
                              const isSaved = history.find((h) => h.id === msg.questionId)?.saved;
                              showToast(isSaved ? "Removed from saved library" : "Saved to your library!");
                            }
                          }}
                          className="flex items-center gap-1 text-[10px] font-semibold text-muted hover:text-ink transition-colors px-1.5 py-0.5 rounded-md hover:bg-accent-soft/50"
                        >
                          {history.find((h) => h.id === msg.questionId)?.saved ? (
                            <>
                              <BookmarkCheck className="size-3 text-accent" />
                              <span className="text-accent font-bold">Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="size-3" />
                              <span>Save</span>
                            </>
                          )}
                        </button>
                      )}
                      <button
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-muted hover:text-ink transition-colors px-1.5 py-0.5 rounded-md hover:bg-accent-soft/50"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="size-3 text-success" />
                            <span className="text-success font-bold">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl rounded-tl-xs border border-border bg-card p-3.5 shadow-2xs">
                  {msg.error ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-1.5 text-danger font-bold text-xs">
                        <AlertTriangle className="size-3.5 shrink-0" />
                        <span>AI Response Error</span>
                      </div>
                      <p className="text-xs text-ink">{msg.error}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="self-start h-7 text-[11px] font-bold border-danger/30 text-danger"
                        icon={<RefreshCw className="size-3" />}
                        onClick={() => {
                          const lastUserMsg = [...chatHistory].reverse().find((m) => m.role === "user");
                          if (lastUserMsg?.text) handleSend(lastUserMsg.text);
                        }}
                      >
                        Retry Answer
                      </Button>
                    </div>
                  ) : msg.text ? (
                    <>
                      <SimpleMarkdown content={msg.text} />

                      {/* Interactive Follow-up Suggestion Chips */}
                      {!msg.isStreaming && (
                        <div className="mt-3 pt-2.5 border-t border-border/50 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="text-[10px] font-bold text-muted mr-1">Follow up:</span>
                          <button
                            disabled={isGenerating}
                            onClick={() => handleSend("Can you simplify this explanation with an everyday analogy?")}
                            className="px-2 py-0.5 rounded-md bg-accent-soft/50 hover:bg-accent-soft border border-border/60 text-ink text-[10px] font-semibold transition-colors"
                          >
                            💡 Simplify with analogy
                          </button>
                          <button
                            disabled={isGenerating}
                            onClick={() => handleSend("Show a numerical practice problem on this concept.")}
                            className="px-2 py-0.5 rounded-md bg-accent-soft/50 hover:bg-accent-soft border border-border/60 text-ink text-[10px] font-semibold transition-colors"
                          >
                            🔢 Give practice problem
                          </button>
                          <button
                            disabled={isGenerating}
                            onClick={() => handleSend("What are the key points I should remember for exams?")}
                            className="px-2 py-0.5 rounded-md bg-accent-soft/50 hover:bg-accent-soft border border-border/60 text-ink text-[10px] font-semibold transition-colors"
                          >
                            📌 Key exam takeaways
                          </button>
                        </div>
                      )}
                    </>
                  ) : msg.isStreaming ? (
                    <div className="flex items-center gap-2 text-xs font-medium text-muted py-0.5">
                      <Loader2 className="size-3 animate-spin text-accent" />
                      <span>Formulating response...</span>
                    </div>
                  ) : null}
                </div>
                <span className="text-[9px] text-muted font-medium pl-1">{msg.timestamp}</span>
              </div>
            )}
          </React.Fragment>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* 5. Sticky Bottom Homework Input Area */}
      <div className="shrink-0 rounded-2xl border border-border bg-card p-2.5 shadow-sm">
        <div className="flex items-center gap-2">
          <Textarea
            placeholder="Ask anything about your studies..."
            rows={1}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full text-xs sm:text-sm resize-none border-0 focus:ring-0 shadow-none min-h-[40px] max-h-24 py-2 text-ink"
            containerClassName="flex-1 min-w-0"
            disabled={isGenerating}
          />
          <Button
            size="sm"
            className="h-10 px-3.5 font-bold bg-ink hover:bg-ink-soft text-white shrink-0 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs"
            disabled={!question.trim() || isGenerating}
            onClick={() => handleSend()}
          >
            {isGenerating ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <>
                <span className="text-xs">Send</span>
                <Send className="size-3" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AskPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full w-full items-center justify-center p-8">
          <Loader2 className="size-5 animate-spin text-accent" />
        </div>
      }
    >
      <AskPageInner />
    </Suspense>
  );
}
