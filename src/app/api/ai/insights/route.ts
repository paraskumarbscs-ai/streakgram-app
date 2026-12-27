import { NextResponse } from "next/server";
import { generateDeterministicAiInsights } from "@/lib/ai/insights-engine";
import type { AiInsightReport, DailyActivity, Post, Profile } from "@/lib/data/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      profile?: Profile;
      activities?: DailyActivity[];
      posts?: Post[];
    };

    if (!body?.profile) {
      return NextResponse.json(
        { error: "Profile context is required." },
        { status: 400 }
      );
    }

    const fallback = generateDeterministicAiInsights({
      profile: body.profile,
      activities: body.activities ?? [],
      posts: body.posts ?? [],
    });

    const openAiKey = process.env.OPENAI_API_KEY?.trim();
    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    if (openAiKey) {
      try {
        const prompt = `Analyze this learner's last 7 days on StreakGram and return strictly JSON matching {weeklySummary, progressAnalysis, consistencyScore (0-100), consistencyInsight, habitRecommendations (3 strings), improvementSuggestions (3 strings)}.
Profile: ${body.profile.full_name}, streak=${body.profile.current_streak}, dailyGoal=${body.profile.daily_goal_minutes}m, interests=${body.profile.learning_interests.join(", ")}.
Recent activities: ${JSON.stringify((body.activities ?? []).slice(-7))}.
Recent posts: ${JSON.stringify((body.posts ?? []).slice(0, 6).map((p) => ({ cat: p.category, mins: p.minutes_spent, desc: p.description })))}.`;

        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openAiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "You are StreakGram AI Coach. Be concise, practical, encouraging, and data-grounded.",
              },
              { role: "user", content: prompt },
            ],
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const parsed = JSON.parse(
            data.choices?.[0]?.message?.content || "{}"
          ) as Partial<AiInsightReport>;
          if (parsed.weeklySummary && parsed.progressAnalysis) {
            return NextResponse.json({
              report: {
                ...fallback,
                ...parsed,
                provider: "openai",
                generatedAt: new Date().toISOString(),
              },
            });
          }
        }
      } catch {
        // Fall through cleanly to deterministic insights
      }
    }

    if (geminiKey) {
      try {
        const prompt = `Return strictly valid JSON with keys: weeklySummary, progressAnalysis, consistencyScore (number 0-100), consistencyInsight, habitRecommendations (array of 3 strings), improvementSuggestions (array of 3 strings). Learner: ${body.profile.full_name}, streak=${body.profile.current_streak}, goal=${body.profile.daily_goal_minutes}m, activities=${JSON.stringify((body.activities ?? []).slice(-7))}`;
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json" },
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            const parsed = JSON.parse(text) as Partial<AiInsightReport>;
            if (parsed.weeklySummary && parsed.progressAnalysis) {
              return NextResponse.json({
                report: {
                  ...fallback,
                  ...parsed,
                  provider: "gemini",
                  generatedAt: new Date().toISOString(),
                },
              });
            }
          }
        }
      } catch {
        // Fall through cleanly to deterministic insights
      }
    }

    return NextResponse.json({ report: fallback });
  } catch {
    return NextResponse.json(
      { error: "Unable to generate AI insights right now." },
      { status: 500 }
    );
  }
}
