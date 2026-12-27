"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6">
      <div className="sg-surface max-w-md w-full rounded-2xl p-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {error.message || "An unexpected error occurred while rendering this page."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl sg-gradient px-4 py-2 text-xs font-bold text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
