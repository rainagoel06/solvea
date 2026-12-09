"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { AppTopbar } from "./AppTopbar";
import { useApp } from "@/context/AppContext";
import { LoadingDots } from "@/components/ui/Loading";

import { AnnualDataDeletionModal } from "@/components/solvea/AnnualDataDeletionModal";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, onboarding, ready } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!isAuthenticated) {
      router.replace("/login");
    } else if (!onboarding.completed) {
      router.replace("/onboarding");
    }
  }, [ready, isAuthenticated, onboarding.completed, router]);

  if (!ready || !isAuthenticated || !onboarding.completed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <LoadingDots label="Loading Solvea…" />
      </div>
    );
  }

  return (
    <div className="flex h-screen h-[100dvh] overflow-hidden bg-bg">
      <Sidebar />
      <div className="flex flex-1 flex-col h-full min-w-0 overflow-hidden">
        <AppTopbar />
        <main className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 pt-4 pb-20 lg:py-6 flex flex-col min-h-0">
          <div className="mx-auto w-full max-w-6xl flex-1 flex flex-col min-h-0 animate-fade-in">{children}</div>
        </main>
      </div>
      <BottomNav />
      <AnnualDataDeletionModal />
    </div>
  );
}
