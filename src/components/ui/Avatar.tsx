"use client";

import React from "react";
import { Crown } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

interface AvatarProps {
  src?: string | null;
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  isPro?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

export function Avatar({
  src,
  name,
  size = "md",
  isPro = false,
  className,
}: AvatarProps) {
  return (
    <div className={cn("relative inline-flex shrink-0", className)}>
      <div
        className={cn(
          "overflow-hidden rounded-full flex items-center justify-center font-bold select-none bg-gradient-to-br from-violet-600 to-blue-600 text-white",
          SIZE_CLASSES[size],
          isPro && "ring-2 ring-amber-400/90 ring-offset-2 ring-offset-[var(--bg-surface)]"
        )}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{getInitials(name || "SG")}</span>
        )}
      </div>
      {isPro && (size === "lg" || size === "xl") && (
        <span
          title="StreakGram Pro"
          className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-md"
        >
          <Crown className="h-3.5 w-3.5" />
        </span>
      )}
    </div>
  );
}
