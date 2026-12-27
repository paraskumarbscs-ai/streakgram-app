"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AtSign, Flame, Gift, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { useStreakGram } from "@/lib/data/provider";
import { signupSchema } from "@/lib/validation/schemas";

function SignUpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRef = searchParams.get("ref") || "";

  const { mode, signUpWithPassword, loginWithGoogle } = useStreakGram();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [verifySent, setVerifySent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signupSchema.safeParse({
      full_name: fullName,
      username: username.toLowerCase(),
      email,
      password,
      referral_code: referralCode || null,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Check registration fields.");
      return;
    }

    setLoading(true);
    const res = await signUpWithPassword(parsed.data);
    setLoading(false);

    if (!res.ok) {
      toast.error(res.error || "Sign up failed.");
      return;
    }

    if (res.needsEmailVerification) {
      setVerifySent(true);
      toast.success("Verification email sent! Check your inbox.");
      return;
    }

    toast.success("Account created! Let's personalize your learning goals.");
    router.push("/onboarding");
  };

  if (verifySent) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
        <div className="sg-surface max-w-md w-full rounded-2xl p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
            <Mail className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold">Verify your email</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            We sent a confirmation link to <strong>{email}</strong>. Click the
            link in your inbox to complete onboarding and start your streak!
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl sg-gradient px-5 py-2.5 text-xs font-bold text-white"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl sg-gradient sg-glow text-white shadow-lg">
              <Flame className="h-6 w-6 fill-white" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight">
              StreakGram
            </span>
          </Link>
          <p className="text-sm text-[var(--text-secondary)]">
            Start your daily learning streak today.
          </p>
        </div>

        <div className="sg-surface rounded-2xl p-6 space-y-4">
          {referralCode && (
            <div className="flex items-center gap-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300">
              <Gift className="h-4 w-4 shrink-0" />
              <span>
                Invited by <strong>@{referralCode}</strong> — complete onboarding
                to unlock their +100 XP referral bonus!
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Create account</h1>
            <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
              {mode === "demo" ? "Demo Mode" : "Live Mode"}
            </span>
          </div>

          <button
            type="button"
            onClick={async () => {
              const res = await loginWithGoogle();
              if (!res.ok) toast.error(res.error || "Google OAuth failed.");
              else if (mode === "demo") router.push("/onboarding");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] py-2.5 text-sm font-semibold transition"
          >
            Continue with Google
          </button>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Full Name
              </label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Username
              </label>
              <div className="relative mt-1">
                <AtSign className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
                  }
                  required
                  placeholder="alex_dev"
                  className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-9 pr-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@domain.com"
                  className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Password (8+ chars)
              </label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Referral Username (optional)
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                placeholder="friend_username"
                className="mt-1 w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3 py-2 text-sm font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sg-gradient sg-glow rounded-xl py-2.5 text-sm font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-50 transition"
            >
              {loading ? "Creating account..." : "Create Free Account"}
            </button>
          </form>

          <p className="text-center text-[11px] text-[var(--text-muted)]">
            By signing up you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>

          <p className="text-center text-xs text-[var(--text-secondary)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-violet-400 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)]" />}>
      <SignUpContent />
    </Suspense>
  );
}
