export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-4">
        <div className="h-12 w-40 mx-auto rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
        <div className="h-36 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
        <div className="h-48 rounded-2xl bg-[var(--bg-surface)] animate-pulse" />
      </div>
    </div>
  );
}
