"use client";

import React, { useMemo, useState } from "react";
import { Snowflake } from "lucide-react";
import type { DailyActivity } from "@/lib/data/types";
import {
  buildThirtyDayHeatmap,
  getLocalCalendarDate,
  type HeatmapDay,
} from "@/lib/engine/streak-engine";
import { cn } from "@/lib/utils";

interface ContributionHeatmapProps {
  activities: DailyActivity[];
  timezone?: string;
  compact?: boolean;
}

const INTENSITY_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[var(--bg-elevated)] border border-[var(--border-subtle)]",
  1: "bg-violet-500/30 border border-violet-500/40",
  2: "bg-violet-500/55 border border-violet-400/60",
  3: "bg-violet-500/80 border border-violet-300/70",
  4: "bg-gradient-to-br from-violet-500 to-blue-500 border border-blue-300/80 shadow-[0_0_12px_rgba(139,92,246,0.45)]",
};

export function ContributionHeatmap({
  activities,
  timezone = "UTC",
  compact = false,
}: ContributionHeatmapProps) {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const days = useMemo(() => {
    const today = getLocalCalendarDate(new Date(), timezone);
    return buildThirtyDayHeatmap(activities, today);
  }, [activities, timezone]);

  const activeDaysCount = days.filter((d) => d.minutes > 0).length;
  const totalMinutes = days.reduce((s, d) => s + d.minutes, 0);

  return (
    <div className="sg-surface rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            30-Day Consistency Heatmap
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {activeDaysCount} active days · {totalMinutes} total minutes logged
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              className={cn("h-3 w-3 rounded-[4px]", INTENSITY_STYLES[level])}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div
        className={cn(
          "grid gap-1.5",
          compact ? "grid-cols-10 sm:grid-cols-15" : "grid-cols-10 sm:grid-cols-15"
        )}
      >
        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            onMouseEnter={() => setHovered(day)}
            onFocus={() => setHovered(day)}
            onClick={() => setHovered(day)}
            title={`${day.date}: ${day.minutes}m (${day.xp} XP)`}
            className={cn(
              "relative aspect-square rounded-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-violet-500 flex items-center justify-center",
              day.freezeUsed
                ? "bg-sky-500/25 border border-sky-400/60"
                : INTENSITY_STYLES[day.intensity]
            )}
          >
            {day.freezeUsed && (
              <Snowflake className="h-3 w-3 text-sky-300" />
            )}
          </button>
        ))}
      </div>

      <div className="mt-3 min-h-[20px] flex items-center justify-between text-xs text-[var(--text-secondary)]">
        {hovered ? (
          <span>
            <strong className="text-[var(--text-primary)]">{hovered.date}</strong>
            {" · "}
            {hovered.freezeUsed
              ? "Protected by Streak Freeze ❄️"
              : `${hovered.minutes} min · ${hovered.checkIns} check-in(s) · ${hovered.xp} XP`}
          </span>
        ) : (
          <span>Hover or tap any square to inspect daily effort</span>
        )}
        <span className="text-[11px] text-[var(--text-muted)]">
          TZ: {timezone}
        </span>
      </div>
    </div>
  );
}
