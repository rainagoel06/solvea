"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/components/ui/Toast";

export default function LoginPage() {
  const { login, isAuthenticated, onboarding, ready } = useApp();
  const { showToast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (isAuthenticated) {
      if (!onboarding.completed) {
        router.replace("/onboarding");
      } else {
        router.replace("/dashboard");
      }
    }
  }, [ready, isAuthenticated, onboarding.completed, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const nextErrors: typeof errors = {};

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) nextErrors.email = "Enter a valid email address";
    if (!password || password.length < 4) nextErrors.password = "Enter your account password";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);

    if (res.success) {
      showToast("Welcome back!");
      router.push("/dashboard");
    } else {
      setFormError(res.error || "Invalid email or password");
      showToast(res.error || "Login failed", "error");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero-gradient px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Card className="bg-card shadow-lg shadow-lilac-dark/10">
          <h1 className="text-xl font-extrabold text-ink">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Log in to continue learning.</p>

          {formError && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 animate-fade-in">
              <AlertCircle className="size-4 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => showToast("Enter your email or contact support to reset your password", "info")}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <Button type="submit" fullWidth loading={loading}>
              Login
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted">or demo access</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="rounded-xl border border-accent/20 bg-accent-soft/40 p-3 text-center">
            <p className="text-[11px] font-semibold text-ink">Demo Account:</p>
            <p className="text-[11px] text-muted">
              Email: <code className="font-mono text-accent">aarav@example.com</code> · Password: <code className="font-mono text-accent">password123</code>
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-accent hover:underline">
              Create one
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
