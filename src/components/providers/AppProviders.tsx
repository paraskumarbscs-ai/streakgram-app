"use client";

import React, { useEffect } from "react";
import { Toaster } from "sonner";
import { StreakGramProvider, ThemeProvider, useTheme } from "@/lib/data/provider";

function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        className: "font-sans",
      }}
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  return (
    <ThemeProvider>
      <StreakGramProvider>
        {children}
        <ThemedToaster />
      </StreakGramProvider>
    </ThemeProvider>
  );
}
