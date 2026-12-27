import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppEnvironment } from "@/lib/config/env";
import { XP_CONSTANTS } from "@/lib/engine/xp-engine";

export async function POST() {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.json(
      { error: "Referral API requires Live Production Mode." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, username, onboarding_completed")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.onboarding_completed) {
      return NextResponse.json({ qualified: false });
    }

    const { data: pendingRef } = await admin
      .from("referrals")
      .select("*")
      .eq("referred_id", user.id)
      .eq("status", "pending")
      .maybeSingle();

    if (!pendingRef || pendingRef.referrer_id === user.id) {
      return NextResponse.json({ qualified: false });
    }

    const nowIso = new Date().toISOString();
    const refKey = `referral:${pendingRef.id}`;

    const { error: txErr } = await admin.from("xp_transactions").insert({
      user_id: pendingRef.referrer_id,
      amount: XP_CONSTANTS.REFERRAL_REWARD,
      reason: `Referral Bonus (@${profile.username})`,
      idempotency_key: refKey,
      metadata: { referral_id: pendingRef.id },
    });

    if (txErr) {
      return NextResponse.json({ qualified: false, reason: "already_rewarded" });
    }

    await admin
      .from("referrals")
      .update({
        status: "qualified",
        xp_awarded: XP_CONSTANTS.REFERRAL_REWARD,
        qualified_at: nowIso,
      })
      .eq("id", pendingRef.id);

    const { data: referrer } = await admin
      .from("profiles")
      .select("total_xp, weekly_xp")
      .eq("id", pendingRef.referrer_id)
      .single();

    if (referrer) {
      await admin
        .from("profiles")
        .update({
          total_xp: referrer.total_xp + XP_CONSTANTS.REFERRAL_REWARD,
          weekly_xp: referrer.weekly_xp + XP_CONSTANTS.REFERRAL_REWARD,
        })
        .eq("id", pendingRef.referrer_id);
    }

    await admin.from("notifications").insert({
      user_id: pendingRef.referrer_id,
      actor_id: user.id,
      type: "referral",
      title: `+${XP_CONSTANTS.REFERRAL_REWARD} XP Referral Reward!`,
      body: `@${profile.username} completed onboarding via your referral invite.`,
      link_url: "/profile",
    });

    return NextResponse.json({ qualified: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
