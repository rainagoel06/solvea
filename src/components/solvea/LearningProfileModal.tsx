"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useApp } from "@/context/AppContext";
import { ACADEMIC_STREAMS, AcademicStream, BOARDS, Board } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";

export function LearningProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, onboarding, saveOnboarding, updateProfile } = useApp();
  const { showToast } = useToast();

  const [grade, setGrade] = useState<number>(onboarding.grade ?? 12);
  const [board, setBoard] = useState<Board>(onboarding.board ?? "CBSE");
  const [stream, setStream] = useState<AcademicStream>(
    (user.stream || onboarding.stream || "Science with Computer Science") as AcademicStream
  );

  function handleSave() {
    saveOnboarding({ grade, board, stream, completed: true });
    updateProfile({ academicLevel: `Grade ${grade}`, stream });
    showToast(`Profile updated to Grade ${grade} · ${stream} · ${board}!`);
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Learning Profile">
      <div className="flex flex-col gap-4">
        <p className="text-xs text-muted">
          Your subjects, topics, quizzes, and AI solutions automatically adapt to your selected Grade, Stream, and Board.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Grade / Class"
            value={grade.toString()}
            onChange={(e) => setGrade(parseInt(e.target.value, 10))}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
              <option key={g} value={g}>
                Class / Grade {g}
              </option>
            ))}
          </Select>

          <Select
            label="Educational Board"
            value={board}
            onChange={(e) => setBoard(e.target.value as Board)}
          >
            {BOARDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </Select>
        </div>

        {grade >= 11 && (
          <Select
            label="Academic Stream"
            value={stream}
            onChange={(e) => setStream(e.target.value as AcademicStream)}
          >
            {ACADEMIC_STREAMS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        )}

        <div className="mt-2 flex justify-end gap-2 pt-3 border-t border-border">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave}>
            Save Profile
          </Button>
        </div>
      </div>
    </Modal>
  );
}
