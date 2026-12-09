"use client";

import React, { useState, useMemo } from "react";
import {
  NotebookPen,
  Plus,
  Search,
  Trash2,
  Edit3,
  BookOpen,
  Calendar,
  X,
  Check,
  Tag,
  User,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { useApp } from "@/context/AppContext";
import { SubjectIcon } from "@/components/ui/SubjectIcon";
import { subjectsForGrade } from "@/lib/services/curriculum";
import { AcademicStream, PersonalNote, Subject } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { formatDate, cn } from "@/lib/utils";

export default function NotesPage() {
  const { user, onboarding, notes, addNote, updateNote, deleteNote } = useApp();
  const { showToast } = useToast();

  const grade = onboarding.grade ?? 12;
  const board = onboarding.board ?? "CBSE";
  const activeStream = (user.stream || onboarding.stream || "Medical (PCB)") as AcademicStream;

  // Curriculum subjects for logged-in student
  const curriculumSubjects = useMemo(
    () => subjectsForGrade(grade, activeStream, board),
    [grade, activeStream, board]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilterSubject, setSelectedFilterSubject] = useState<string>("All");

  // Modal / Form state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subject, setSubject] = useState<Subject>(curriculumSubjects[0] || "Physics");

  // Viewing full note modal
  const [activeViewNote, setActiveViewNote] = useState<PersonalNote | null>(null);

  // Filter notes for logged in user
  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchesSubject = selectedFilterSubject === "All" || n.subject === selectedFilterSubject;
      const matchesSearch =
        !searchQuery.trim() ||
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSubject && matchesSearch;
    });
  }, [notes, selectedFilterSubject, searchQuery]);

  function handleOpenCreate() {
    setEditingNoteId(null);
    setTitle("");
    setContent("");
    setSubject(curriculumSubjects[0] || "Physics");
    setEditorOpen(true);
  }

  function handleOpenEdit(n: PersonalNote) {
    setEditingNoteId(n.id);
    setTitle(n.title);
    setContent(n.content);
    setSubject(n.subject);
    setEditorOpen(true);
  }

  function handleSaveNote(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast("Please provide both a title and note content.", "error");
      return;
    }

    if (editingNoteId) {
      updateNote(editingNoteId, { title: title.trim(), content: content.trim(), subject });
      showToast("Note updated successfully!");
    } else {
      addNote({ title: title.trim(), content: content.trim(), subject });
      showToast("New note saved to your personal notebook!");
    }

    setEditorOpen(false);
    setEditingNoteId(null);
    setTitle("");
    setContent("");
  }

  function handleDeleteNote(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    deleteNote(id);
    if (activeViewNote?.id === id) setActiveViewNote(null);
    showToast("Note deleted.");
  }

  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col gap-5 min-h-0 w-full pb-6">
      {/* 1. Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight flex items-center gap-2">
              <NotebookPen className="size-6 text-accent" /> My Notes
            </h1>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-bold text-accent">
              Personal Notebook
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted font-medium">
            Capture your personal study notes, key takeaways, and revision summaries.
          </p>
        </div>

        <Button
          size="sm"
          className="bg-ink hover:bg-ink-soft text-white font-bold h-9 px-4 rounded-xl flex items-center gap-1.5 shadow-2xs"
          onClick={handleOpenCreate}
        >
          <Plus className="size-4" />
          <span>New Note</span>
        </Button>
      </div>

      {/* 3. Search Bar & Subject Filter Chips */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search your notes by keyword or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-xs sm:text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedFilterSubject("All")}
            className={cn(
              "px-3 py-1 rounded-xl text-xs font-semibold transition-all shrink-0 border",
              selectedFilterSubject === "All"
                ? "bg-ink border-ink text-white font-bold shadow-2xs"
                : "bg-card border-border text-ink-soft hover:border-accent/40 hover:text-ink"
            )}
          >
            All Subjects ({notes.length})
          </button>
          {curriculumSubjects.map((sub) => {
            const count = notes.filter((n) => n.subject === sub).length;
            const isSelected = selectedFilterSubject === sub;
            return (
              <button
                key={sub}
                onClick={() => setSelectedFilterSubject(sub)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all shrink-0 border",
                  isSelected
                    ? "bg-ink border-ink text-white font-bold shadow-2xs"
                    : "bg-card border-border text-ink-soft hover:border-accent/40 hover:text-ink"
                )}
              >
                <SubjectIcon subject={sub} className="size-3.5" />
                <span>{sub}</span>
                {count > 0 && <span className="text-[10px] opacity-80">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-12 my-auto rounded-2xl border border-dashed border-border bg-card/60 p-6">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent mb-3">
            <BookOpen className="size-6" />
          </div>
          <h3 className="text-base font-bold text-ink">No notes found</h3>
          <p className="mt-1 max-w-xs text-xs text-muted">
            {searchQuery || selectedFilterSubject !== "All"
              ? "No notes match your active filter. Try clearing your search or selecting a different subject."
              : "You haven't written any study notes yet. Click below to start capturing key learnings!"}
          </p>
          <Button size="sm" className="mt-4 bg-ink text-white font-bold" onClick={handleOpenCreate}>
            + Create your first note
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((n) => (
            <Card
              key={n.id}
              hover
              onClick={() => setActiveViewNote(n)}
              className="flex flex-col justify-between p-4 border-border bg-card cursor-pointer group shadow-2xs hover:border-accent/40"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1 text-[11px] font-bold text-accent bg-accent-soft/70 px-2.5 py-0.5 rounded-full border border-accent/20">
                    <SubjectIcon subject={n.subject} className="size-3.5" />
                    <span>{n.subject}</span>
                  </span>
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(n);
                      }}
                      className="p-1 rounded-md text-muted hover:text-ink hover:bg-lilac-mist/50 transition-colors"
                      title="Edit Note"
                    >
                      <Edit3 className="size-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteNote(n.id, e)}
                      className="p-1 rounded-md text-muted hover:text-danger hover:bg-danger-soft/50 transition-colors"
                      title="Delete Note"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-ink group-hover:text-accent transition-colors line-clamp-1">
                  {n.title}
                </h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed line-clamp-4 whitespace-pre-wrap">
                  {n.content}
                </p>
              </div>

              <div className="mt-4 pt-2.5 border-t border-border/60 flex items-center justify-between text-[10px] text-muted font-medium">
                <span className="flex items-center gap-1">
                  <Calendar className="size-3" />
                  {formatDate(n.createdAt)}
                </span>
                <span className="font-semibold text-accent group-hover:underline">Read full note →</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 5. CREATE / EDIT NOTE MODAL */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fade-in">
          <Card className="w-full max-w-lg p-5 bg-card border-border shadow-xl flex flex-col gap-4 rounded-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                <NotebookPen className="size-5 text-accent" />
                {editingNoteId ? "Edit Note" : "Create New Note"}
              </h3>
              <button
                onClick={() => setEditorOpen(false)}
                className="p-1 rounded-lg text-muted hover:text-ink hover:bg-lilac-mist transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Subject</label>
                <Select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as Subject)}
                  className="w-full text-xs font-semibold"
                >
                  {curriculumSubjects.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">Note Title</label>
                <Input
                  placeholder="e.g. Newton's 2nd Law & Derivations"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-xs sm:text-sm font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">Note Content</label>
                <Textarea
                  placeholder="Write your study notes, key formulas, bullet points, or revision summary here..."
                  rows={6}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="text-xs sm:text-sm leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs font-semibold"
                  onClick={() => setEditorOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-ink hover:bg-ink-soft text-white font-bold text-xs px-4"
                  icon={<Check className="size-3.5" />}
                >
                  Save Note
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* 6. FULL NOTE VIEW MODAL */}
      {activeViewNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fade-in">
          <Card className="w-full max-w-xl max-h-[85vh] overflow-y-auto p-5 bg-card border-border shadow-xl flex flex-col gap-4 rounded-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge tone="lilac">{activeViewNote.subject}</Badge>
                  <span className="text-[10px] text-muted font-medium flex items-center gap-1">
                    <Calendar className="size-3" /> {formatDate(activeViewNote.createdAt)}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-ink">{activeViewNote.title}</h2>
              </div>
              <button
                onClick={() => setActiveViewNote(null)}
                className="p-1 rounded-lg text-muted hover:text-ink hover:bg-lilac-mist transition-colors shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-ink leading-relaxed whitespace-pre-wrap border-b border-border pb-4">
              {activeViewNote.content}
            </div>

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                size="sm"
                className="text-xs text-danger border-danger/30 hover:bg-danger-soft"
                icon={<Trash2 className="size-3.5" />}
                onClick={(e) => handleDeleteNote(activeViewNote.id, e)}
              >
                Delete Note
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs font-semibold"
                  icon={<Edit3 className="size-3.5" />}
                  onClick={() => {
                    const noteToEdit = activeViewNote;
                    setActiveViewNote(null);
                    handleOpenEdit(noteToEdit);
                  }}
                >
                  Edit Note
                </Button>
                <Button
                  size="sm"
                  className="bg-ink text-white font-bold text-xs"
                  onClick={() => setActiveViewNote(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
