"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Flame, Mail } from "lucide-react";
import { toast } from "sonner";
import { useStreakGram } from "@/lib/data/provider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const { mode } = useStreakGram();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "demo") {
      setSent(true);
      toast.info("Demo Mode: Simulated password reset email sent.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        toast.error(error.message);
      } else {
        setSent(true);
        toast.success("Password reset email sent!");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-4">
      <div className="w-full max-w-md sg-surface rounded-2xl p-6 space-y-5">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
        </Link>

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl sg-gradient text-white">
            <Flame className="h-5 w-5 fill-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Reset your password</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              We&apos;ll send a secure recovery link to your email.
            </p>
          </div>
        </div>

        {sent ? (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 p-4 text-sm text-emerald-300">
            Check <strong>{email}</strong> for your password reset link.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full sg-gradient rounded-xl py-2.5 text-sm font-bold text-white"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
