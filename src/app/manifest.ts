import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StreakGram — Social Learning & Daily Streaks",
    short_name: "StreakGram",
    description:
      "Build Consistency. Share Progress. Grow Together. Daily learning streaks, XP leaderboards, and accountability feeds.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#09090f",
    theme_color: "#7c3aed",
    categories: ["education", "productivity", "social"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
