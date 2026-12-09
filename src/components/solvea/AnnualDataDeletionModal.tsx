"use client";

import React from "react";
import { AlertTriangle, Calendar, CheckCircle2, History, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/components/ui/Toast";

export function AnnualDataDeletionModal() {
  const {
    isAnnualDeletionDue,
    annualModalOpen,
    confirmAnnualDataDeletion,
    dismissAnnualPrompt,
    accountCreatedAt,
  } = useApp();
  const { showToast } = useToast();

  const isOpen = isAnnualDeletionDue || annualModalOpen;

  if (!isOpen) return null;

  const creationYear = accountCreatedAt ? new Date(accountCreatedAt).getFullYear() : new Date().getFullYear() - 1;

  function handleAnswer(deleteHistory: boolean) {
    confirmAnnualDataDeletion(deleteHistory);
    if (deleteHistory) {
      showToast("All history and data from last year have been deleted.");
    } else {
      showToast("Your history and progress from last year have been kept.");
    }
  }

  return (
    <Modal open={isOpen} onClose={dismissAnnualPrompt} title="Annual Data & History Review">
      <div className="flex flex-col gap-5 py-1">
        {/* Header Visual Badge */}
        <div className="flex items-center gap-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-accent/10 to-transparent p-4 border border-amber-500/20">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
            <Calendar className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-ink">Annual Data Retention Review</h4>
            <p className="text-xs text-muted font-medium">
              Account created on {accountCreatedAt ? new Date(accountCreatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : "1 year ago"}
            </p>
          </div>
        </div>

        {/* Main Question Prompt */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-ink font-extrabold text-sm sm:text-base">
            <History className="size-4 text-accent shrink-0" />
            <span>Should I delete all the history and data from last year?</span>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Exactly 1 year has passed since your account was created. You can choose to start fresh by clearing last year&apos;s history and quiz records, or keep all your past data intact.
          </p>
        </div>

        {/* Action Choice Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2 border-t border-border/60">
          <Button
            variant="outline"
            className="h-10 text-xs font-bold border-border text-ink hover:bg-lilac-mist/50"
            icon={<CheckCircle2 className="size-4 text-accent" />}
            onClick={() => handleAnswer(false)}
          >
            No, Keep My Data
          </Button>

          <Button
            variant="danger"
            className="h-10 text-xs font-bold"
            icon={<Trash2 className="size-4" />}
            onClick={() => handleAnswer(true)}
          >
            Yes, Delete History
          </Button>
        </div>
      </div>
    </Modal>
  );
}
