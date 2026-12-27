import { NextResponse } from "next/server";
import { getAppEnvironment } from "@/lib/config/env";

export async function GET() {
  const env = getAppEnvironment();
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const paymentProvider = process.env.PAYMENT_PROVIDER?.trim() || "demo";
  const hasStripe = Boolean(
    process.env.STRIPE_SECRET_KEY?.trim() && process.env.STRIPE_PRO_PRICE_ID?.trim()
  );
  const hasLemon = Boolean(
    process.env.LEMONSQUEEZY_API_KEY?.trim() &&
      process.env.LEMONSQUEEZY_VARIANT_ID?.trim()
  );

  return NextResponse.json({
    ok: true,
    appName: env.appName,
    mode: env.mode,
    supabaseConfigured: env.supabaseConfigured,
    configurationError: env.configurationError,
    aiProvider: hasOpenAi ? "openai" : hasGemini ? "gemini" : "deterministic",
    paymentProvider:
      paymentProvider === "stripe" && hasStripe
        ? "stripe"
        : paymentProvider === "lemonsqueezy" && hasLemon
        ? "lemonsqueezy"
        : "demo",
    timestamp: new Date().toISOString(),
  });
}
