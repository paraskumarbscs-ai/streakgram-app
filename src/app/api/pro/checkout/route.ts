import { NextResponse } from "next/server";
import { getAppEnvironment } from "@/lib/config/env";

export async function POST(request: Request) {
  const env = getAppEnvironment();
  const provider = (process.env.PAYMENT_PROVIDER?.trim() || "demo").toLowerCase();
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  const stripePriceId = process.env.STRIPE_PRO_PRICE_ID?.trim();
  const lemonKey = process.env.LEMONSQUEEZY_API_KEY?.trim();
  const lemonStoreId = process.env.LEMONSQUEEZY_STORE_ID?.trim();
  const lemonVariantId = process.env.LEMONSQUEEZY_VARIANT_ID?.trim();

  let origin = env.appUrl;
  try {
    origin = new URL(request.url).origin;
  } catch {
    // keep env.appUrl
  }

  if (provider === "stripe" && stripeKey && stripePriceId) {
    try {
      const form = new URLSearchParams({
        mode: "subscription",
        "line_items[0][price]": stripePriceId,
        "line_items[0][quantity]": "1",
        success_url: `${origin}/pro?checkout=success`,
        cancel_url: `${origin}/pro?checkout=cancelled`,
      });
      const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        return NextResponse.json({
          demoOnly: false,
          provider: "stripe",
          checkoutUrl: data.url,
        });
      }
      return NextResponse.json(
        { error: data.error?.message || "Stripe checkout creation failed." },
        { status: 502 }
      );
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Stripe API error." },
        { status: 502 }
      );
    }
  }

  if (provider === "lemonsqueezy" && lemonKey && lemonStoreId && lemonVariantId) {
    try {
      const res = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lemonKey}`,
          Accept: "application/vnd.api+json",
          "Content-Type": "application/vnd.api+json",
        },
        body: JSON.stringify({
          data: {
            type: "checkouts",
            attributes: {
              product_options: {
                redirect_url: `${origin}/pro?checkout=success`,
              },
            },
            relationships: {
              store: { data: { type: "stores", id: lemonStoreId } },
              variant: { data: { type: "variants", id: lemonVariantId } },
            },
          },
        }),
      });
      const data = await res.json();
      const url = data?.data?.attributes?.url;
      if (res.ok && url) {
        return NextResponse.json({
          demoOnly: false,
          provider: "lemonsqueezy",
          checkoutUrl: url,
        });
      }
      return NextResponse.json(
        { error: "Lemon Squeezy checkout creation failed." },
        { status: 502 }
      );
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Lemon Squeezy API error." },
        { status: 502 }
      );
    }
  }

  // Honest transparent fallback when payment credentials are absent
  return NextResponse.json({
    demoOnly: true,
    provider: "demo",
    liveActivationEnabled: false,
    message:
      "Live payment credentials (Stripe / Lemon Squeezy) are not configured. Only Demo Checkout preview is available; no real payment will be processed.",
  });
}
