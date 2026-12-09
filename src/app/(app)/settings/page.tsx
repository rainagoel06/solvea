"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut, User, Mail, GraduationCap, BookOpen, ShieldCheck, LogIn, Calendar, History } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/components/ui/Toast";
import { initials } from "@/lib/utils";

export default function SettingsPage() {
  const {
    user,
    onboarding,
    isAuthenticated,
    updateProfile,
    logout,
    accountCreatedAt,
    triggerAnnualPromptManually,
  } = useApp();
  const { showToast } = useToast();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    showToast("Logged out successfully");
    router.push("/login");
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">Settings & Account</h1>
        <p className="mt-1 text-sm text-muted">Manage your profile credentials, preferences, and account session.</p>
      </div>

      {/* User Credentials Card */}
      <Card className="flex flex-col gap-5 border border-border/80 p-5 shadow-2xs">
        <div className="flex items-center gap-4 border-b border-border/60 pb-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-ink text-xl font-bold text-white shadow-sm">
            {initials(user.name || "Student")}
          </span>
          <div>
            <h2 className="text-lg font-bold text-ink">{user.name}</h2>
            <p className="text-xs font-medium text-muted">{user.email}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="size-3" />
              Active Student Session
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted/80 mb-3">User Credentials</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-bg p-3">
              <User className="size-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-muted">Full Name</p>
                <p className="truncate text-xs font-bold text-ink">{user.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-bg p-3">
              <Mail className="size-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-muted">Email Address</p>
                <p className="truncate text-xs font-bold text-ink">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-bg p-3">
              <GraduationCap className="size-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-muted">Grade / Board</p>
                <p className="truncate text-xs font-bold text-ink">
                  {user.academicLevel || "Class 12"} · {onboarding.board || "CBSE"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-bg p-3">
              <BookOpen className="size-4 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-muted">Stream / Focus</p>
                <p className="truncate text-xs font-bold text-ink">
                  {onboarding.stream || "General Science"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Account & Session Management */}
      <Card className="flex flex-col gap-4 border border-border/80 p-5 shadow-2xs">
        <h2 className="text-base font-bold text-ink">Account & Session</h2>
        <div className="flex flex-col gap-3 rounded-xl bg-accent-soft/40 p-4 border border-accent/20 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-ink">
              Logged in as <span className="font-bold text-accent">{user.email}</span>
            </p>
            <p className="text-[11px] text-muted">Logging out will end your current session and return you to the home page.</p>
          </div>
          {isAuthenticated ? (
            <Button
              variant="danger"
              icon={<LogOut className="size-4" />}
              onClick={handleLogout}
              className="shrink-0 font-bold"
            >
              Logout
            </Button>
          ) : (
            <Button
              variant="primary"
              icon={<LogIn className="size-4" />}
              onClick={() => router.push("/login")}
              className="shrink-0 font-bold"
            >
              Log In
            </Button>
          )}
        </div>
      </Card>

      {/* 1-Year Data Retention & Annual Cleanup */}
      <Card className="flex flex-col gap-4 border border-border/80 p-5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div>
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <Calendar className="size-4 text-accent" /> 1-Year Data Retention & Annual Cleanup
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Account created: <span className="font-bold text-ink">{accountCreatedAt ? new Date(accountCreatedAt).toLocaleDateString() : "1 year ago"}</span>
            </p>
          </div>
          <Badge tone="lilac">Annual Cycle</Badge>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-lilac-mist/30 p-3.5 rounded-xl border border-border/60">
          <div>
            <p className="text-xs font-bold text-ink">Should I delete all the history and data from last year?</p>
            <p className="text-[11px] text-muted">Review 1-year data retention choices or manually run the annual prompt.</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 text-xs font-bold border-accent/30 text-accent hover:bg-accent-soft"
            icon={<History className="size-3.5" />}
            onClick={() => {
              triggerAnnualPromptManually();
            }}
          >
            Review Annual Deletion
          </Button>
        </div>
      </Card>

      {/* Learning Preferences */}
      <Card className="flex flex-col gap-4 border border-border/80 p-5 shadow-2xs">
        <h2 className="text-base font-bold text-ink">Learning Preferences</h2>
        <Select
          label="Explanation depth preference"
          value={user.explanationPreference}
          onChange={(e) => {
            updateProfile({ explanationPreference: e.target.value as typeof user.explanationPreference });
            showToast("Explanation preference updated");
          }}
        >
          <option value="Simple">Simple</option>
          <option value="Standard">Standard</option>
          <option value="Detailed">Detailed</option>
        </Select>
      </Card>

      {/* Notifications */}
      <Card className="flex flex-col gap-4 border border-border/80 p-5 shadow-2xs">
        <h2 className="text-base font-bold text-ink">Notifications</h2>
        <label className="flex items-center justify-between rounded-xl border border-border/80 bg-card px-4 py-3 cursor-pointer">
          <div>
            <p className="text-xs font-semibold text-ink">Daily study reminders</p>
            <p className="text-[11px] text-muted">Receive reminders to maintain your daily study streak.</p>
          </div>
          <input
            type="checkbox"
            checked={user.notifications}
            onChange={(e) => updateProfile({ notifications: e.target.checked })}
            className="size-4 accent-[color:var(--color-accent)]"
          />
        </label>
      </Card>
    </div>
  );
}
