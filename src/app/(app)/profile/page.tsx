"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Badge } from "@/components/ui/Badge";
import { useApp } from "@/context/AppContext";
import { initials } from "@/lib/utils";
import { Subject } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { Check, Trophy } from "lucide-react";

const ALL_SUBJECTS: Subject[] = [
  "Mathematics",
  "Science",
  "English",
  "Social Studies",
  "Computer Science",
  "Physics",
  "Chemistry",
  "Biology",
];

export default function ProfilePage() {
  const { user, updateProfile, onboarding, level, xp, achievements } = useApp();
  const { showToast } = useToast();
  const [name, setName] = useState(user.name);
  const [academicLevel, setAcademicLevel] = useState(user.academicLevel);
  const [subjects, setSubjects] = useState<Subject[]>(user.preferredSubjects);

  function toggleSubject(s: Subject) {
    setSubjects((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function handleSave() {
    updateProfile({ name, academicLevel, preferredSubjects: subjects });
    showToast("Profile updated");
  }

  const unlocked = achievements.filter((a) => a.unlocked);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center gap-4">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-ink-gradient text-xl font-extrabold text-white">
          {initials(user.name)}
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-ink">{user.name}</h1>
          <p className="text-sm text-muted">{user.email}</p>
          <Badge tone="lilac" className="mt-1.5">
            {level} · {xp} XP
          </Badge>
        </div>
      </div>

      <Card className="flex flex-col gap-4">
        <h2 className="font-bold text-ink">Profile details</h2>
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label="Email" value={user.email} disabled className="opacity-70" />
        <Select label="Academic level" value={academicLevel} onChange={(e) => setAcademicLevel(e.target.value)}>
          {Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`).map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </Select>
        <div>
          <p className="text-sm font-medium text-ink">Preferred subjects</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_SUBJECTS.map((s) => (
              <Chip key={s} active={subjects.includes(s)} onClick={() => toggleSubject(s)}>
                {subjects.includes(s) && <Check className="mr-1 inline size-3.5" />}
                {s}
              </Chip>
            ))}
          </div>
        </div>
        <div className="text-sm text-muted">
          Board: <span className="font-semibold text-ink">{onboarding.board ?? "Not set"}</span>
          {onboarding.state && <> · State: <span className="font-semibold text-ink">{onboarding.state}</span></>}
          {" "}· Grade: <span className="font-semibold text-ink">{onboarding.grade ?? "Not set"}</span>
        </div>
        <Button onClick={handleSave} className="self-start">
          Save changes
        </Button>
      </Card>

      <Card>
        <h2 className="flex items-center gap-2 font-bold text-ink">
          <Trophy className="size-4 text-gold" /> Achievements
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center ${
                a.unlocked ? "border-gold/40 bg-warning-soft" : "border-border bg-lilac-mist/40 opacity-60"
              }`}
            >
              <Trophy className={`size-5 ${a.unlocked ? "text-gold" : "text-muted"}`} />
              <p className="text-xs font-bold text-ink">{a.name}</p>
              <p className="text-[11px] text-muted">{a.description}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{unlocked.length} of {achievements.length} unlocked</p>
      </Card>
    </div>
  );
}
