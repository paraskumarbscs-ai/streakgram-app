import Link from "next/link";
import { Compass, Flame } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6">
      <div className="sg-surface max-w-md w-full rounded-2xl p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl sg-gradient text-white">
          <Flame className="h-7 w-7 fill-white" />
        </div>
        <h1 className="text-2xl font-extrabold">404 — Page Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The streak or profile page you are looking for doesn&apos;t exist or moved.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-xl sg-gradient px-5 py-2.5 text-xs font-bold text-white"
          >
            Back to Dashboard
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)]"
          >
            <Compass className="h-3.5 w-3.5" /> Explore
          </Link>
        </div>
      </div>
    </div>
  );
}
