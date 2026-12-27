import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppEnvironment } from "@/lib/config/env";

export async function POST(request: Request) {
  const env = getAppEnvironment();
  if (env.mode !== "live" || !env.supabaseConfigured) {
    return NextResponse.json(
      { error: "Follows API requires Live Production Mode." },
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

    const { targetUserId } = (await request.json()) as {
      targetUserId?: string;
    };
    if (!targetUserId || targetUserId === user.id) {
      return NextResponse.json(
        { error: "Invalid follow target." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: existing } = await admin
      .from("follows")
      .select("id")
      .eq("follower_id", user.id)
      .eq("following_id", targetUserId)
      .maybeSingle();

    if (existing) {
      await admin.from("follows").delete().eq("id", existing.id);
      return NextResponse.json({ following: false });
    }

    const { error } = await admin.from("follows").insert({
      follower_id: user.id,
      following_id: targetUserId,
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const { data: actor } = await admin
      .from("profiles")
      .select("full_name, username")
      .eq("id", user.id)
      .single();

    await admin.from("notifications").insert({
      user_id: targetUserId,
      actor_id: user.id,
      type: "follow",
      title: `${actor?.full_name || "Someone"} started following you`,
      body: "Compare weekly streaks on the Friends Leaderboard.",
      link_url: actor?.username ? `/profile/${actor.username}` : "/followers",
    });

    return NextResponse.json({ following: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
