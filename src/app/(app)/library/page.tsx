"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, History as HistoryIcon, Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { SubjectIcon } from "@/components/ui/SubjectIcon";
import { useApp } from "@/context/AppContext";
import { formatDate, cn } from "@/lib/utils";
import { useToast } from "@/components/ui/Toast";

export default function MyLibraryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab: "history" | "saved" = searchParams.get("tab") === "saved" ? "saved" : "history";

  const { history, toggleSaved, removeFromHistory } = useApp();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");

  // Display limit states (Top 5 for History, Top 5 for Saved)
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [showAllSaved, setShowAllSaved] = useState(false);

  const setActiveTab = (tab: "history" | "saved") => {
    router.replace(`/library?tab=${tab}`, { scroll: false });
  };

  const savedList = useMemo(() => history.filter((q) => q.saved), [history]);

  const subjects = useMemo(
    () => ["All", ...Array.from(new Set(history.map((h) => h.analysis.subject)))],
    [history]
  );

  function matchesSearch(q: typeof history[0], query: string) {
    if (!query.trim()) return true;
    const lq = query.toLowerCase();
    return (
      q.question.toLowerCase().includes(lq) ||
      (q.analysis?.subject && q.analysis.subject.toLowerCase().includes(lq)) ||
      (q.analysis?.topic && q.analysis.topic.toLowerCase().includes(lq)) ||
      (q.analysis?.questionType && q.analysis.questionType.toLowerCase().includes(lq)) ||
      (q.analysis?.concepts && q.analysis.concepts.some((c) => c.toLowerCase().includes(lq)))
    );
  }

  const filteredHistory = history.filter((q) => {
    if (!matchesSearch(q, search)) return false;
    if (subject !== "All" && q.analysis.subject !== subject) return false;
    return true;
  });

  const filteredSaved = savedList.filter((q) => {
    if (!matchesSearch(q, search)) return false;
    if (subject !== "All" && q.analysis.subject !== subject) return false;
    return true;
  });

  // Top 5 limit for History unless View All is active or filtering
  const displayedHistory = showAllHistory || search.length > 0 || subject !== "All"
    ? filteredHistory
    : filteredHistory.slice(0, 5);

  // Top 5 limit for Saved unless View All is active or filtering
  const displayedSaved = showAllSaved || search.length > 0 || subject !== "All"
    ? filteredSaved
    : filteredSaved.slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">My Library</h1>
        <p className="mt-1 text-muted">Your repository of past questions, AI solutions, and saved materials.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab("history")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
            activeTab === "history"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <HistoryIcon className="size-4" />
          Recent History ({history.length})
        </button>
        <button
          onClick={() => setActiveTab("saved")}
          className={cn(
            "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors",
            activeTab === "saved"
              ? "border-accent text-accent"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <Bookmark className="size-4" />
          My Saved Library ({savedList.length})
        </button>
      </div>

      {/* Search & Filter Bar */}
      <Card className="flex flex-col gap-4 sm:flex-row sm:items-end p-4">
        <div className="flex-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">Search Library</label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input
              className="pl-9 text-sm"
              placeholder="Search your saved questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <Select label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="sm:w-44 text-xs font-medium">
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </Card>

      {/* History Tab */}
      {activeTab === "history" && (
        <>
          {filteredHistory.length === 0 ? (
            <EmptyState
              icon={HistoryIcon}
              title="No history items found"
              description="Ask Solvea a new question to start building your learning history."
              action={
                <Link href="/ask">
                  <Button size="sm">Ask a Question</Button>
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-bold text-muted px-1">
                <span>Recent Activity (Showing {displayedHistory.length} of {filteredHistory.length} items)</span>
              </div>
              {displayedHistory.map((q, idx) => (
                <Card key={q.id} className="flex items-center justify-between gap-4 p-4 border-border">
                  <Link href={`/solve/${q.id}`} className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink text-sm">
                      <span className="text-muted mr-1.5 font-bold">{idx + 1}.</span>
                      {q.question}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone="lilac" className="inline-flex items-center gap-1">
                        <SubjectIcon subject={q.analysis.subject} className="size-3" />
                        <span>{q.analysis.subject}</span>
                      </Badge>
                      <Badge tone="neutral">{q.analysis.topic}</Badge>
                      <span className="text-xs text-muted">{formatDate(q.createdAt)}</span>
                    </div>
                  </Link>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        toggleSaved(q.id);
                        showToast(q.saved ? "Removed from saved" : "Saved to library");
                      }}
                      className="rounded-full p-2 text-muted hover:bg-lilac-mist hover:text-accent transition-colors"
                      aria-label={q.saved ? "Unsave" : "Save"}
                      title={q.saved ? "Unsave" : "Save"}
                    >
                      {q.saved ? <BookmarkCheck className="size-5 text-accent" /> : <Bookmark className="size-5" />}
                    </button>
                    <button
                      onClick={() => {
                        removeFromHistory(q.id);
                        showToast("Removed from history");
                      }}
                      className="rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger transition-colors"
                      aria-label="Remove from history"
                      title="Remove from history"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </Card>
              ))}

              {filteredHistory.length > 5 && search.length === 0 && subject === "All" && (
                <div className="flex justify-center pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAllHistory((prev) => !prev)}
                    icon={showAllHistory ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                    className="font-bold rounded-xl bg-card border-border hover:border-accent hover:bg-lilac-mist/40 transition-all shadow-2xs"
                  >
                    {showAllHistory ? "Show top 5 ▲" : `View all (${filteredHistory.length} questions) ▼`}
                  </Button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Saved Tab */}
      {activeTab === "saved" && (
        <>
          {filteredSaved.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No saved items found."
              description={savedList.length === 0 ? "Save any question from Ask Solvea to access it here in your library." : "Try adjusting your search or subject filters."}
              action={
                <Link href="/ask">
                  <Button size="sm">Ask a Question</Button>
                </Link>
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-bold text-muted px-1">
                <span>Saved Items (Showing {displayedSaved.length} of {filteredSaved.length} items)</span>
              </div>
              {displayedSaved.map((q, idx) => (
                <Card key={q.id} className="flex items-center justify-between gap-4 p-4 border-border">
                  <Link href={`/solve/${q.id}`} className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink text-sm">
                      <span className="text-muted mr-1.5 font-bold">{idx + 1}.</span>
                      {q.question}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone="lilac" className="inline-flex items-center gap-1">
                        <SubjectIcon subject={q.analysis.subject} className="size-3" />
                        <span>{q.analysis.subject}</span>
                      </Badge>
                      <Badge tone="neutral">{q.analysis.topic}</Badge>
                      <span className="text-xs text-muted">Saved · {formatDate(q.createdAt)}</span>
                    </div>
                  </Link>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        toggleSaved(q.id);
                        showToast("Removed from saved library (retained in history)");
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-lilac-mist/40 text-xs font-semibold text-accent hover:bg-lilac-mist hover:border-accent/40 transition-all cursor-pointer"
                      aria-label="Remove from saved"
                      title="Remove from saved"
                    >
                      <BookmarkCheck className="size-4 text-accent" />
                      <span>Remove from Saved</span>
                    </button>
                  </div>
                </Card>
              ))}

              {filteredSaved.length > 5 && search.length === 0 && subject === "All" && (
                <div className="flex justify-center pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAllSaved((prev) => !prev)}
                    icon={showAllSaved ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                    className="font-bold rounded-xl bg-card border-border hover:border-accent hover:bg-lilac-mist/40 transition-all shadow-2xs"
                  >
                    {showAllSaved ? "Show top 5 ▲" : `View all (${filteredSaved.length} saved items) ▼`}
                  </Button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
